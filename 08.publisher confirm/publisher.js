const amqb = require('amqplib');
const config = require('./config');

async function publisher_ack_wait_(msg){
    try{
        //1. Create connection 
        const connection = await amqb.connect(config.rabbitMQ.url);

        //2. Create channel 
        const channel = await connection.createConfirmChannel();
        
        //3. assert queue, durable for persitent message
        const queue = config.rabbitMQ.queue.name;
        await channel.assertQueue(queue, {durable:true });

        console.log(`Message send : ${JSON.stringify(msg)}`);

        let sendMesasge = await channel.sendToQueue(queue, Buffer.from (JSON.stringify(msg)), {persistent:true});
        let confirmation = await channel.waitForConfirms();

        console.log(`message confirmed`);


        //4. check the ack confirm

        const ack_channel= config.rabbitMQ.queue.name_ack;
        await channel.assertQueue(ack_channel,{durable:true});

        await new Promise((resolve)=>{
            channel.consume(ack_channel,(msg)=>{
            if(msg){
                console.log(`consumer confirmed : ${msg.content.toString()}`);
                channel.ack(msg);
                resolve();
            }
            },{noAck:false})
        });
        


        channel.close();
        connection.close();
    
    }catch(error){
         console.error(error.message);
    }
}


const message = process.argv[2] || "Hello World!";
publisher_ack_wait_({msg:message});