const express = require('express');
const axios = require('axios');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

const getTransactionServiceUrl = () => process.env.TRANSACTION_SERVICE_URL;

/**
 * @desc    Get report of all cars that entered between dates
 * @route   GET /api/reports/entries
 * @access  Private/Admin
 */
router.get('/entries', protect, adminOnly, async (req, res) => {
    try {
        const { startDate, endDate, page, limit } = req.query;

        const config = {
            headers: { Authorization: req.headers.authorization },
            params: { startDate, endDate, page, limit }
        };

        const response = await axios.get(`${getTransactionServiceUrl()}/api/transactions`, config);
        res.json(response.data);
    } catch (error) {
        console.error(error);
        res.status(error.response?.status || 500).json({ message: error.message });
    }
});

/**
 * @desc    Get report of all cars that exited between dates with total amount
 * @route   GET /api/reports/exits
 * @access  Private/Admin
 */
router.get('/exits', protect, adminOnly, async (req, res) => {
    try {
        const { startDate, endDate, page, limit } = req.query;

        const config = {
            headers: { Authorization: req.headers.authorization },
            params: { startDate, endDate, status: 'OUT', page, limit }
        };

        const response = await axios.get(`${getTransactionServiceUrl()}/api/transactions`, config);
        const data = response.data;

        // Note: Total revenue calculation across all pages would require a separate count/sum query.
        // For efficiency in this demo, we'll return the total if requested, or just the page data.
        // In a real app, we'd have a separate aggregation endpoint for the total.

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(error.response?.status || 500).json({ message: error.message });
    }
});

const nodemailer = require('nodemailer');

/**
 * @desc    Send report via email
 * @route   POST /api/reports/email
 * @access  Private/Admin
 */
router.post('/email', protect, adminOnly, async (req, res) => {
    try {
        const { startDate, endDate, type } = req.body;

        // Configure transporter using environment variables
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "smtp.gmail.com",
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const config = {
            headers: { Authorization: req.headers.authorization },
            params: { startDate, endDate, status: type === 'exits' ? 'OUT' : undefined }
        };
        const response = await axios.get(`${getTransactionServiceUrl()}/api/transactions`, config);
        const data = response.data;

        // Use recipient from request or fallback to admin email
        const recipient = process.env.REPORT_RECIPIENT || "izabayonadine08@gmail.com";

        let info = await transporter.sendMail({
            from: `"Parking System" <${process.env.SMTP_USER || 'noreply@parkingsystem.com'}>`,
            to: recipient,
            subject: `Parking Report (${type.toUpperCase()}): ${startDate} to ${endDate}`,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                    <div style="background: #6366f1; padding: 24px; color: white; text-align: center;">
                        <h1 style="margin: 0; font-size: 24px;">Parking System Report</h1>
                    </div>
                    <div style="padding: 24px;">
                        <p style="margin-top: 0;">A new parking report has been generated for your review.</p>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; color: #64748b;">Report Type:</td>
                                <td style="padding: 8px 0; font-weight: bold; text-transform: uppercase;">${type}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #64748b;">Period:</td>
                                <td style="padding: 8px 0; font-weight: bold;">${startDate} to ${endDate}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #64748b;">Total Records:</td>
                                <td style="padding: 8px 0; font-weight: bold;">${data.pagination?.total || 0}</td>
                            </tr>
                        </table>
                        <div style="margin-top: 32px; text-align: center;">
                            <a href="${process.env.DASHBOARD_URL || '#'}" style="background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">View Dashboard</a>
                        </div>
                    </div>
                    <div style="background: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8;">
                        This is an automated report generated by the Parking Management System.
                    </div>
                </div>
            `,
        });

        console.log("Email sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));

        res.json({
            message: 'Email sent successfully!',
            previewUrl: nodemailer.getTestMessageUrl(info)
        });
    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({ message: error.message || 'Failed to send email' });
    }
});

module.exports = router;
