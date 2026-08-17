const amqb=  require('amqplib');
const config = require('./config');

async function consumer_confimration(){

    try{
        //1. create connectino to rabbitMQ
        const connection = await amqb.connect(config.rabbitMQ.url);
        //2. Connect to channel
        const channel = await connection.createConfirmChannel();

        //3. Define a queue for publish confirmation
        const queue = config.rabbitMQ.queue.name;
        await channel.assertQueue(queue, {durable :true});
        

        console.log(`waiting for message in queue ${queue}`);
        
        channel.consume(queue,(msg)=>{
            if(msg){
                console.log(`Recieved message : ${(msg.content.toString())}`);
                channel.ack(msg);

                //customize the ack message for publisher
                const ack_channel = config.rabbitMQ.queue.name_ack;
                channel.sendToQueue(
                    //new channel to send ack confirm
                    ack_channel,
                    Buffer.from(JSON.stringify({
                        status:"processed",
                        originalMessage: msg,
                        processedAt: new Date().toISOString()
                    }))
                    
                )
            }
        }, {noAck:false})


    }catch(error){
        console.log(error);
    }

}

consumer_confimration();