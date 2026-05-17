/**
 * NOTIFICATION SERVICE
 * 
 * This is a simple Kafka consumer that listens to enrollment events
 * and processes them (in this case, just logging to console).
 * 
 * Events consumed:
 * - student.enrolled: When a student enrolls in a course
 * - course.completed: When a course is completed
 */

const { Kafka } = require('kafkajs');

// Create Kafka client
const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: ['localhost:9092'] // Kafka broker address
});

// Create consumer
const consumer = kafka.consumer({ groupId: 'notification-group' });

/**
 * Process a student enrolled event
 * In a real system, this could send an email, SMS, or in-app notification
 */
const handleStudentEnrolled = (message) => {
  const data = JSON.parse(message.value.toString());
  console.log('');
  console.log('📧 ============================================');
  console.log('📧 NEW ENROLLMENT NOTIFICATION');
  console.log('📧 ============================================');
  console.log(`📧 Student ID: ${data.studentId}`);
  console.log(`📧 Course ID: ${data.courseId}`);
  console.log(`📧 Enrollment ID: ${data.enrollmentId}`);
  console.log(`📧 Time: ${new Date(data.timestamp).toISOString()}`);
  console.log('📧 ============================================');
  console.log('');
};

/**
 * Process a course completed event
 * In a real system, this could send a certificate or congratulations message
 */
const handleCourseCompleted = (message) => {
  const data = JSON.parse(message.value.toString());
  console.log('');
  console.log('🎓 ============================================');
  console.log('🎓 COURSE COMPLETION NOTIFICATION');
  console.log('🎓 ============================================');
  console.log(`🎓 Student ID: ${data.studentId}`);
  console.log(`🎓 Course ID: ${data.courseId}`);
  console.log(`🎓 Enrollment ID: ${data.enrollmentId}`);
  console.log(`🎓 Time: ${new Date(data.timestamp).toISOString()}`);
  console.log('🎓 ============================================');
  console.log('');
};

/**
 * Start the notification service
 */
const startNotificationService = async () => {
  try {
    // Connect consumer
    console.log('📨 Connecting to Kafka...');
    await consumer.connect();
    console.log('✅ Connected to Kafka');

    // Subscribe to topics
    console.log('👂 Subscribing to topics...');
    await consumer.subscribe({ topics: ['student.enrolled', 'course.completed'] });
    console.log('✅ Subscribed to:');
    console.log('   - student.enrolled');
    console.log('   - course.completed');

    // Start consuming messages
    console.log('🎤 Starting to consume messages...');
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        console.log(`\n📬 Message received from topic: ${topic} (partition: ${partition})`);

        try {
          if (topic === 'student.enrolled') {
            handleStudentEnrolled(message);
          } else if (topic === 'course.completed') {
            handleCourseCompleted(message);
          }
        } catch (error) {
          console.error('❌ Error processing message:', error);
        }
      }
    });

    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('\n📴 SIGTERM received, shutting down gracefully...');
      await consumer.disconnect();
      console.log('✅ Notification Service disconnected');
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Failed to start Notification Service:', error);
    process.exit(1);
  }
};

// Start the service
console.log('🚀 Starting Notification Service...');
console.log('');
startNotificationService();
