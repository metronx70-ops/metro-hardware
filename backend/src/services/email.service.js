'use strict';

const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Lazily-created SMTP transport. Email is a best-effort side channel: if SMTP
 * is not configured we log the message instead of sending, so business actions
 * (like approving a user) never fail just because mail isn't set up.
 */
let transporter = null;

function isConfigured() {
  return !!(config.smtp.host && config.smtp.user && config.smtp.pass);
}

function getTransporter() {
  if (!isConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return transporter;
}

async function sendMail({ to, subject, html, text }) {
  if (!to) return;
  const tx = getTransporter();
  if (!tx) {
    logger.info(`[email] SMTP not configured — would send "${subject}" to ${to}`);
    return;
  }
  try {
    await tx.sendMail({ from: config.smtp.from, to, subject, html, text });
    logger.info(`[email] sent "${subject}" to ${to}`);
  } catch (err) {
    // Never throw to the caller — mail failure must not roll back the action.
    logger.error(`[email] failed to send to ${to}: ${err.message}`);
  }
}

/**
 * Notify a buyer that their account has been approved.
 */
async function sendApprovalEmail(user) {
  if (!user?.email) return;
  const subject = 'Your Metro Hardware account is approved';
  const text =
    `Hello ${user.name},\n\n` +
    'Your Metro Hardware wholesale account has been approved. ' +
    'You can now sign in with your registered mobile number and password to browse the catalog and place orders.\n\n' +
    '— Metro Hardware';
  const html =
    `<p>Hello <strong>${user.name}</strong>,</p>` +
    '<p>Your Metro Hardware wholesale account has been <strong>approved</strong>. ' +
    'You can now sign in with your registered mobile number and password to browse the catalog and place orders.</p>' +
    '<p>— Metro Hardware</p>';
  await sendMail({ to: user.email, subject, html, text });
}

module.exports = { sendMail, sendApprovalEmail, isConfigured };
