import cron from "node-cron";
import { filtertasks, createnotification, updatetaskreminded } from "../database.js";

async function  addnotification() {
    try
    {
        console.log("Cron is running!");
        const tasks = await filtertasks();

    if(tasks.length == 0)
    {
        return;
    }
    console.log("mapping tasks to the notifications");
    const notifications = tasks.map(task => [
        task.title,task.id,task.userid,task.endtime
    ]);

    const remindtasks = tasks.map(task => task.id);

   
    await createnotification(notifications);
    console.log("Notification created !");
    
    await updatetaskreminded(remindtasks);
    console.log("task updated !");
}
catch(err)
{
    console.log("cron reminder error",err);
}
}


//cron.schedule("*/5 * * * *" , addnotification, () => {console.log("Cron is running!");});
cron.schedule("*/5 * * * * *", addnotification, () => {
    //console.log("Cron is running!");
});
