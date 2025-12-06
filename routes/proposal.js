const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const proposals = await prisma.proposal.findMany({
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      count: proposals.length,
      data: proposals
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching proposals'
    });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const proposal = await prisma.proposal.findUnique({
      where: {
        id: req.params.id
      }
    });
    
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }
    
    res.json({
      success: true,
      data: proposal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching proposal'
    });
  }
});

// Create a new proposal
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      cc_name,
      type,
      event_title,
      event_proposal,
      expected_capacity,
      duration,
      event_start_date,
      event_start_time,
      event_end_date,
      event_end_time,
      expected_sponsorship,
      expected_prize_money,
      is_overnight,
      poc_name,
      poc_registration_number,
      poc_contact,
      collaborating_cc,
    } = req.body;

    // Validate required fields
    if (
      !cc_name ||
      !type ||
      !event_title ||
      !event_proposal ||
      !expected_capacity ||
      !duration ||
      !event_start_date ||
      !event_start_time ||
      !event_end_date ||
      !event_end_time ||
      expected_sponsorship === undefined ||
      !poc_name ||
      !poc_registration_number ||
      !poc_contact
    ) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    // Validate event type
    const validTypes = ['competition', 'hackathon', 'workshop', 'ted_talk'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid event type' });
    }

    // Validate contact number (should be 10 digits)
    if (!/^\d{10}$/.test(poc_contact)) {
      return res.status(400).json({ message: 'Contact number must be 10 digits' });
    }

    const proposal = await prisma.proposal.create({
      data: {
        cc_name,
        type,
        event_title,
        event_proposal,
        expected_capacity: parseInt(expected_capacity),
        duration: parseInt(duration),
        event_start_date,
        event_start_time,
        event_end_date,
        event_end_time,
        expected_sponsorship: parseInt(expected_sponsorship),
        expected_prize_money: expected_prize_money ? parseInt(expected_prize_money) : null,
        is_overnight: is_overnight || false,
        poc_name,
        poc_registration_number,
        poc_contact,
        collaborating_cc: collaborating_cc || null,
        submitted_by: req.user.email,
      },
    });

    res.status(201).json({
      message: 'Proposal submitted successfully',
      proposal,
    });
  } catch (error) {
    console.error('Error creating proposal:', error);
    res.status(500).json({ message: 'Error submitting proposal' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const proposal = await prisma.proposal.findUnique({
      where: {
        id: req.params.id
      }
    });
    
    if (!proposal) {
      return res.status(440).json({
        success: false,
        message: 'Proposal not found'
      });
    }
    
    await prisma.proposal.delete({
      where: {
        id: req.params.id
      }
    });
    
    res.json({
      success: true,
      message: 'Proposal deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting proposal'
    });
  }
});

module.exports = router;