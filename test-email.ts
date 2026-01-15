/**
 * Test Email Service
 *
 * Script để test kết nối và gửi email OTP
 *
 * Usage:
 *   npm run test:email
 */

import dotenv from "dotenv";
import { EmailService } from "./src/services/email.service.js";

// Load environment variables
dotenv.config();

async function testEmailService() {
  console.log("\n🧪 Testing Email Service...\n");

  const emailService = new EmailService();

  // Test 1: Verify Connection
  console.log("📡 Test 1: Verifying SMTP connection...");
  try {
    const isConnected = await emailService.verifyConnection();
    if (isConnected) {
      console.log("✅ SMTP connection successful!\n");
    } else {
      console.log("❌ SMTP connection failed!\n");
      return;
    }
  } catch (error) {
    console.error("❌ Error verifying connection:", error);
    return;
  }

  // Test 2: Send Test OTP
  const testEmail = process.env.TEST_EMAIL || "test@example.com";
  const testOTP = "123456";

  console.log(`📧 Test 2: Sending test OTP to ${testEmail}...`);
  try {
    await emailService.sendOTP(testEmail, testOTP);
    console.log("✅ Test OTP email sent successfully!\n");
  } catch (error) {
    console.error("❌ Error sending test OTP:", error);
    return;
  }

  console.log("🎉 All tests passed!");
  console.log("\nℹ️  Configuration used:");
  console.log(`   Host: ${process.env.EMAIL_HOST}`);
  console.log(`   Port: ${process.env.EMAIL_PORT}`);
  console.log(`   User: ${process.env.EMAIL_USER}`);
  console.log(`   From: ${process.env.EMAIL_FROM}`);
  console.log("\n💡 Tips:");
  console.log("   - Check your spam folder if you don't see the email");
  console.log("   - Make sure 2-Step Verification is enabled on Gmail");
  console.log(
    "   - Verify you're using an App Password, not your regular password"
  );
}

// Run the test
testEmailService()
  .then(() => {
    console.log("\n✨ Test completed!\n");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Test failed:", error);
    process.exit(1);
  });
