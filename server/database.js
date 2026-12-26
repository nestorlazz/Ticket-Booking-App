
import mysql from "mysql2";
import "dotenv/config";
import { randomUUID } from "node:crypto";

const pool = mysql
  .createPool({
    host: process.env.HOST,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE,
  })
  .promise();

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function createError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

// CUSTOMER OPERATIONS

export async function getcustomers() {
  const [data] = await pool.query("SELECT * FROM customers");
  return data;
}

export async function getcustomer(id) {
  const [data] = await pool.query(
    "SELECT * FROM customers WHERE id = ?",
    [id]
  );
  return data[0];
}

export async function createcustomer(
  name, company, address, city, postal, phone, email
) {
  await pool.query(
    `INSERT INTO customers
      (name, company, address, city, postal, phone, email)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, company, address, city, postal, phone, email]
  );
}

export async function updatecustomer(
  id, name, company, address, city, postal, phone, email
) {
  await pool.query(
    `UPDATE customers
     SET name = ?, company = ?, address = ?, city = ?,
         postal = ?, phone = ?, email = ?
     WHERE id = ?`,
    [name, company, address, city, postal, phone, email, id]
  );
}

export async function deletecustomer(id) {
  await pool.query("DELETE FROM customers WHERE id = ?", [id]);
}

// PRODUCT OPERATIONS

export async function getproducts() {
  const [data] = await pool.query("SELECT * FROM products");
  return data;
}

export async function getproduct(id) {
  const [data] = await pool.query(
    "SELECT * FROM products WHERE id = ?",
    [id]
  );
  return data[0];
}

export async function addproduct(name, description, price, gst, type) {
  await pool.query(
    `INSERT INTO products (name, description, price, gst, type)
     VALUES (?, ?, ?, ?, ?)`,
    [name, description, price, gst, type]
  );
}

export async function updateproduct(
  id, name, description, price, gst, type
) {
  await pool.query(
    `UPDATE products
     SET name = ?, description = ?, price = ?, gst = ?, type = ?
     WHERE id = ?`,
    [name, description, price, gst, type, id]
  );
}

export async function deleteproduct(id) {
  await pool.query("DELETE FROM products WHERE id = ?", [id]);
}

// QUOTATION TOTALS
// Product prices are treated as GST-exclusive.

async function calculateQuotationTotals(quotationid, executor = pool) {
  const [rows] = await executor.query(
    `SELECT
       COALESCE(SUM(quantity * price), 0) AS subtotal,
       COALESCE(SUM(quantity * price * gst / 100), 0) AS gstamount
     FROM quotationitems
     WHERE quotationid = ?`,
    [quotationid]
  );

  const subtotal = roundMoney(rows[0].subtotal);
  const gstamount = roundMoney(rows[0].gstamount);

  return {
    subtotal,
    gstamount,
    grandtotal: roundMoney(subtotal + gstamount),
  };
}

export async function recalculatequotation(quotationid, executor = pool) {
  const totals = await calculateQuotationTotals(quotationid, executor);

  await executor.query(
    `UPDATE quotations
     SET subtotal = ?, grandtotal = ?
     WHERE id = ?`,
    [totals.subtotal, totals.grandtotal, quotationid]
  );

  return totals;
}

// QUOTATION OPERATIONS

export async function getquotations() {
  const [data] = await pool.query(`
    SELECT
      q.id,
      q.customerid,
      c.name AS customername,
      q.datetime,
      q.updatedtime,
      q.subtotal,
      q.grandtotal,
      COALESCE((
        SELECT ROUND(SUM(qi.quantity * qi.price * qi.gst / 100), 2)
        FROM quotationitems qi
        WHERE qi.quotationid = q.id
      ), 0) AS gstamount,
      i.id AS invoiceid,
      i.invoicenumber
    FROM quotations q
    JOIN customers c ON q.customerid = c.id
    LEFT JOIN invoices i ON i.quotationid = q.id
    ORDER BY q.id DESC
  `);

  return data;
}

export async function getquotation(id) {
  const [data] = await pool.query(`
    SELECT
      q.id,
      q.customerid,
      c.name AS customername,
      q.datetime,
      q.updatedtime,
      q.subtotal,
      q.grandtotal,
      COALESCE((
        SELECT ROUND(SUM(qi.quantity * qi.price * qi.gst / 100), 2)
        FROM quotationitems qi
        WHERE qi.quotationid = q.id
      ), 0) AS gstamount,
      i.id AS invoiceid,
      i.invoicenumber
    FROM quotations q
    JOIN customers c ON q.customerid = c.id
    LEFT JOIN invoices i ON i.quotationid = q.id
    WHERE q.id = ?
  `, [id]);

  return data[0];
}

export async function getquotationitems(id) {
  const [data] = await pool.query(`
    SELECT
      qi.id,
      qi.quotationid,
      qi.productid,
      p.name AS productname,
      qi.quantity,
      qi.price,
      qi.gst,
      ROUND(qi.quantity * qi.price, 2) AS linesubtotal,
      ROUND(qi.quantity * qi.price * qi.gst / 100, 2) AS linegst,
      ROUND(qi.quantity * qi.price * (1 + qi.gst / 100), 2) AS linetotal
    FROM quotationitems qi
    JOIN products p ON qi.productid = p.id
    WHERE qi.quotationid = ?
    ORDER BY qi.id
  `, [id]);

  return data;
}

export async function createquotation(customerid, datetime) {
  const [result] = await pool.query(
    `INSERT INTO quotations
      (customerid, datetime, subtotal, grandtotal)
     VALUES (?, ?, 0, 0)`,
    [customerid, datetime]
  );

  return result.insertId;
}

export async function updatequotation(id, customerid, datetime) {
  await pool.query(
    `UPDATE quotations
     SET customerid = ?, datetime = ?
     WHERE id = ?`,
    [customerid, datetime, id]
  );
}

export async function addquotationitem(
  quotationid, productid, quantity, price, gst
) {
  await pool.query(
    `INSERT INTO quotationitems
      (quotationid, productid, quantity, price, gst)
     VALUES (?, ?, ?, ?, ?)`,
    [quotationid, productid, quantity, price, gst]
  );

  return recalculatequotation(quotationid);
}

export async function updatequotationitem(
  id, quotationid, productid, quantity, price, gst
) {
  const [result] = await pool.query(
    `UPDATE quotationitems
     SET productid = ?, quantity = ?, price = ?, gst = ?
     WHERE id = ? AND quotationid = ?`,
    [productid, quantity, price, gst, id, quotationid]
  );

  if (result.affectedRows) {
    await recalculatequotation(quotationid);
  }

  return result.affectedRows;
}

export async function deletequotationitem(id) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [items] = await connection.query(
      "SELECT quotationid FROM quotationitems WHERE id = ? FOR UPDATE",
      [id]
    );

    if (!items.length) {
      await connection.rollback();
      return false;
    }

    const quotationid = items[0].quotationid;

    await connection.query(
      "DELETE FROM quotationitems WHERE id = ?",
      [id]
    );

    await recalculatequotation(quotationid, connection);
    await connection.commit();

    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deletequotation(id) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [invoices] = await connection.query(
      "SELECT id FROM invoices WHERE quotationid = ? FOR UPDATE",
      [id]
    );

    if (invoices.length) {
      throw createError(
        "QUOTATION_HAS_INVOICE",
        "This quotation already has an invoice and cannot be deleted."
      );
    }

    await connection.query(
      "DELETE FROM quotationitems WHERE quotationid = ?",
      [id]
    );

    const [result] = await connection.query(
      "DELETE FROM quotations WHERE id = ?",
      [id]
    );

    await connection.commit();
    return result.affectedRows > 0;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// INVOICE OPERATIONS

export async function getinvoices() {
  const [data] = await pool.query(`
    SELECT
      i.id,
      i.quotationid,
      i.invoicenumber,
      i.datetime,
      c.name AS customername,
      i.subtotal,
      i.grandtotal,
      COALESCE((
        SELECT ROUND(SUM(ii.quantity * ii.price * ii.gst / 100), 2)
        FROM invoiceitems ii
        WHERE ii.invoiceid = i.id
      ), 0) AS gstamount
    FROM invoices i
    JOIN quotations q ON i.quotationid = q.id
    JOIN customers c ON q.customerid = c.id
    ORDER BY i.id DESC
  `);

  return data;
}

export async function getinvoice(id) {
  const [data] = await pool.query(`
    SELECT
      i.id,
      i.quotationid,
      i.invoicenumber,
      i.datetime,
      c.name AS customername,
      i.subtotal,
      i.grandtotal,
      COALESCE((
        SELECT ROUND(SUM(ii.quantity * ii.price * ii.gst / 100), 2)
        FROM invoiceitems ii
        WHERE ii.invoiceid = i.id
      ), 0) AS gstamount
    FROM invoices i
    JOIN quotations q ON i.quotationid = q.id
    JOIN customers c ON q.customerid = c.id
    WHERE i.id = ?
  `, [id]);

  return data[0];
}

export async function getinvoiceitems(id) {
  const [data] = await pool.query(`
    SELECT
      ii.id,
      ii.invoiceid,
      ii.productid,
      p.name AS productname,
      ii.quantity,
      ii.price,
      ii.gst,
      ROUND(ii.quantity * ii.price, 2) AS linesubtotal,
      ROUND(ii.quantity * ii.price * ii.gst / 100, 2) AS linegst,
      ROUND(ii.quantity * ii.price * (1 + ii.gst / 100), 2) AS linetotal
    FROM invoiceitems ii
    JOIN products p ON ii.productid = p.id
    WHERE ii.invoiceid = ?
    ORDER BY ii.id
  `, [id]);

  return data;
}

// Convert one quotation into one invoice.
// Invoice and invoice items are created in the same transaction.

export async function createinvoicefromquotation(quotationid) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [quotations] = await connection.query(
      "SELECT id FROM quotations WHERE id = ? FOR UPDATE",
      [quotationid]
    );

    if (!quotations.length) {
      throw createError("QUOTATION_NOT_FOUND", "Quotation not found.");
    }

    const [existingInvoices] = await connection.query(
      "SELECT id FROM invoices WHERE quotationid = ?",
      [quotationid]
    );

    if (existingInvoices.length) {
      throw createError(
        "INVOICE_EXISTS",
        "An invoice already exists for this quotation."
      );
    }

    const [items] = await connection.query(
      `SELECT productid, quantity, price, gst
       FROM quotationitems
       WHERE quotationid = ?
       ORDER BY id`,
      [quotationid]
    );

    if (!items.length) {
      throw createError(
        "NO_QUOTATION_ITEMS",
        "Add at least one item before creating an invoice."
      );
    }

    let subtotal = 0;
    let gstamount = 0;

    for (const item of items) {
      const lineSubtotal = Number(item.quantity) * Number(item.price);
      subtotal += lineSubtotal;
      gstamount += lineSubtotal * Number(item.gst) / 100;
    }

    subtotal = roundMoney(subtotal);
    gstamount = roundMoney(gstamount);
    const grandtotal = roundMoney(subtotal + gstamount);

    // A temporary unique value is replaced by the final number
    // using the generated invoice ID, all within this transaction.
    const temporaryNumber = `INV-TEMP-${randomUUID()}`;

    const [result] = await connection.query(
      `INSERT INTO invoices
        (quotationid, invoicenumber, datetime, subtotal, grandtotal)
       VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?)`,
      [quotationid, temporaryNumber, subtotal, grandtotal]
    );

    const invoiceId = result.insertId;
    const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const invoiceNumber =
      `INV-${dateStamp}-${String(invoiceId).padStart(6, "0")}`;

    await connection.query(
      "UPDATE invoices SET invoicenumber = ? WHERE id = ?",
      [invoiceNumber, invoiceId]
    );

    await connection.query(
      `INSERT INTO invoiceitems
        (invoiceid, productid, quantity, price, gst)
       SELECT ?, productid, quantity, price, gst
       FROM quotationitems
       WHERE quotationid = ?`,
      [invoiceId, quotationid]
    );

    await connection.commit();

    return {
      id: invoiceId,
      invoicenumber: invoiceNumber,
      quotationid,
      subtotal,
      gstamount,
      grandtotal,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getuser(email) {
 const [user] = await pool.query("select * from users where email = ?", [email]);
 return user[0];
}

export async function getuserid(userid) {
 const [user] = await pool.query("select * from users where id = ?", [userid]);
 return user[0];
}


export async function getusers(userid) {
    const [users] = await pool.query("SELECT * FROM users where id != ?", [userid]);
    return users;
}

export async function createuser(name, email, password, phone) {
  await pool.query("insert into users (name, email, password, phone) values(?, ?, ?, ?)", [name, email, password, phone]);
}


function toMySQLDateTime(value) {
  const date = new Date(value);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);

  const p = Object.fromEntries(parts.map(part => [part.type, part.value]));

  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

export async function createtask(title, description, userid, starttime, endtime) {
  const [result] = await pool.query(
    "INSERT INTO tasks (title, description, userid, starttime, endtime) VALUES (?, ?, ?, ?, ?)",
    [
      title,
      description || null,
      userid,
      toMySQLDateTime(starttime),
      toMySQLDateTime(endtime)
    ]
  );

  return result.insertId;
}


export async function gettasks(userid){
  const [tasks] = await pool.query("select * from tasks where userid = ?", [userid]);
  return tasks;
}

export async function updatetask(id, title, description, userid, starttime, endtime){
  await pool.query("update tasks  set  title = ?, description = ?, starttime = ?,endtime = ? where id = ? and userid = ?", [ title, description || null, toMySQLDateTime(starttime), toMySQLDateTime(endtime), id, userid]);
}

export async function deletetask(id, userid) {
    const [result] = await pool.query(
        "DELETE FROM tasks WHERE id = ? AND userid = ?",
        [id, userid]
    );

    console.log("Deleted rows:", result.affectedRows);
    return result.affectedRows;
}

export async function gettask(id,userid){
  const [tasks] = await pool.query("select * from tasks where id = ? and userid = ?", [id, userid]);
  return tasks[0];
}

export async function updatetaskreminded (ids) {
  if (ids.length == 0)
  {
    return;
  }
  await pool.query("update tasks set reminded = true where id in (?)", [ids]);
}

export async function filtertasks () {
  const [result] = await pool.query("select * from tasks where reminded = false and endtime <= date_add(now(), interval 10 minute) and endtime > now()");
  return result;
}

export async function getnotifications(userid){
  const [notifications] = await pool.query("select id, title, taskid, userid, createdat, notified, unix_timestamp(endtime) * 1000 as endtime from notifications where userid = ? and notified = false", [userid]);
  return notifications;
}

export async function getnotification(id, userid, taskid){
  const [notification] = await pool.query("select * from notifications where id = ? and userid = ? and taskid = ?", [id, userid, taskid]);
  return notification[0];
}

export async function createnotification(notifications) {
  const [result] = await pool.query("insert into notifications (title, taskid, userid, endtime) values ?", [notifications]);
  return result.insertId;
}

export async function updatenotification(id, userid) {
  await pool.query("update notifications set notified = true where id = ? and userid = ?", [id, userid]);
}

export async function deletenotification(id, userid) {
  await pool.query("delete from  notifications where id  = ? and userid = ?  and notified = true", [id, userid]);
}

export async function createbooking (userid, seats, price) {
  const [result] = await pool.query("insert into booking (userid, seats, price) values (?,?,?)", [userid, JSON.stringify(seats), price]);
  return result.insertId;
}

export async function getbookings(userid){
  const [booking] = await pool.query("select * from booking where userid = ? and status = 'booked'",[userid]);
  return booking;
}

export async function getallbookings(userid){
  const [booking] = await pool.query("select seats from booking where status = 'booked' and userid != ?", [userid]);
  return booking;
}

export async function getbooking(id, userid){
  const [result] = await pool.query("select seats from booking where id = ? and userid = ?", [id, userid]);
  return result;
}

export async function getbookedseats() {
  const [booked] = await pool.query ("select seats from booking where status = 'booked'");
  return booked ;
}

export async function updatebookingstatus(id, userid) {
  await pool.query("update booking set status = 'booked' where id = ? and userid = ?",[id,userid]);
}

export async function deletebooking (id, userid) {
  await pool.query("delete from booking where id = ?  and userid = ?", [id, userid]);
}

export async function updateseats (seats) {
  await pool.query("update seats set seats = ? where id = 1", [seats]);
}

export async function getseats() {
  const [seats] = await pool.query ("select seats from seats where id = 1");
  return seats[0];
}