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
            }
        }, {noAck:false})


    }catch(error){
        console.log(error);
    }

}

consumer_confimration();