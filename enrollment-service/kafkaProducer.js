/**
 * KAFKA PRODUCER
 * 
 * This file sets up Kafka producer for publishing enrollment events.
 * Events published:
 * - student.enrolled: When a student enrolls in a course
 * - course.completed: When a course is marked as completed
 */

const { Kafka } = require('kafkajs');

// Create Kafka client
const kafka = new Kafka({
  clientId: 'enrollment-service',
  brokers: ['localhost:9092'] // Kafka broker address
});

// Create producer
const producer = kafka.producer();

let isConnected = false;

/**
 * Connect the Kafka producer
 */
const connectProducer = async () => {
  try {
    await producer.connect();
    isConnected = true;
    console.log('✅ Kafka producer connected');
  } catch (error) {
    console.error('❌ Error connecting Kafka producer:', error);
    throw error;
  }
};

/**
 * Publish a student enrollment event
 * @param {number} studentId - ID of the student
 * @param {number} courseId - ID of the course
 * @param {string} enrollmentId - ID of the enrollment
 */
const publishStudentEnrolled = async (studentId, courseId, enrollmentId) => {
  if (!isConnected) {
    console.warn('⚠️  Kafka producer not connected, skipping event');
    return;
  }

  try {
    await producer.send({
      topic: 'student.enrolled',
      messages: [
        {
          key: `student-${studentId}`,
          value: JSON.stringify({
            studentId,
            courseId,
            enrollmentId,
            timestamp: Date.now(),
            event: 'student.enrolled'
          })
        }
      ]
    });
    console.log(`📨 Event published: student.enrolled (studentId: ${studentId}, courseId: ${courseId})`);
  } catch (error) {
    console.error('❌ Error publishing student.enrolled event:', error);
  }
};

/**
 * Publish a course completion event
 * @param {number} studentId - ID of the student
 * @param {number} courseId - ID of the course
 * @param {string} enrollmentId - ID of the enrollment
 */
const publishCourseCompleted = async (studentId, courseId, enrollmentId) => {
  if (!isConnected) {
    console.warn('⚠️  Kafka producer not connected, skipping event');
    return;
  }

  try {
    await producer.send({
      topic: 'course.completed',
      messages: [
        {
          key: `student-${studentId}`,
          value: JSON.stringify({
            studentId,
            courseId,
            enrollmentId,
            timestamp: Date.now(),
            event: 'course.completed'
          })
        }
      ]
    });
    console.log(`📨 Event published: course.completed (studentId: ${studentId}, courseId: ${courseId})`);
  } catch (error) {
    console.error('❌ Error publishing course.completed event:', error);
  }
};

/**
 * Disconnect the Kafka producer
 */
const disconnectProducer = async () => {
  try {
    if (isConnected) {
      await producer.disconnect();
      isConnected = false;
      console.log('✅ Kafka producer disconnected');
    }
  } catch (error) {
    console.error('❌ Error disconnecting Kafka producer:', error);
  }
};

module.exports = {
  connectProducer,
  publishStudentEnrolled,
  publishCourseCompleted,
  disconnectProducer
};
