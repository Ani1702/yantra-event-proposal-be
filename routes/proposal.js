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

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { cc_name, type, event_title, event_proposal, expected_capacity, duration } = req.body;

    if (!cc_name || !type || !event_title || !event_proposal || !expected_capacity || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const validTypes = ['competition', 'hackathon', 'workshop', 'ted_talk'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid type. Must be one of: competition, hackathon, workshop, ted_talk'
      });
    }

    if (isNaN(expected_capacity) || expected_capacity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Expected capacity must be a positive number'
      });
    }

    const newProposal = await prisma.proposal.create({
      data: {
        cc_name,
        type,
        event_title,
        event_proposal,
        expected_capacity: parseInt(expected_capacity),
        duration,
        submitted_by: req.user.email
      }
    });

    res.status(201).json({
      success: true,
      message: 'Proposal created successfully',
      data: newProposal
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error creating proposal'
    });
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