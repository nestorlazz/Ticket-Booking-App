import express from "express";
import Stripe from "stripe";
export const paymentrouter = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

paymentrouter.post("/:userid/:bookingid", async(req,res,next) => {

    try{
         console.log("Payment post received...");
    const userid = req.params.userid;
    const bookingid = req.params.bookingid;
    const { seats, amount, noofseats } = req.body;
    console.log("proceeding to payment");

    const session  = await stripe.checkout.sessions.create(
        {
            line_items : [{
                price_data : {
                    currency : "inr",
                    product_data: {
                        name : "Seat Booking"
                    },
                    unit_amount : amount
                },
                quantity : 1
            }],
            mode : "payment",
            success_url: `http://localhost:5173/success/user/${userid}/${bookingid}`,
            cancel_url : `http://localhost:5173/cancel/user/${userid}/${bookingid}`
        }
    );
    console.log("Sending the url back to the frontend");
    res.status(200).json({url : session.url});
    }
    catch(err)
    {
        next(err);
    }
});