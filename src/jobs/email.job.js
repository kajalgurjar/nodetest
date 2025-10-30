const Queue = require('bull');
const emailQueue = new Queue('email-queue');

// Add job to queue
const sendEmailJob = async (data) => {
    return emailQueue.add(data, {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000
        }
    });
};

// Process jobs
emailQueue.process(async (job) => {
    // This is where you would integrate with your email service
    console.log('Sending email:', job.data);
    // Simulate email sending
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Email sent successfully');
});

module.exports = {
    sendEmailJob
};