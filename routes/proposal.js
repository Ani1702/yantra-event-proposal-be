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
      preferred_venue,
      // Tech Competition & Hackathon fields
      competition_description,
      competition_structure,
      competition_rules,
      judgement_criteria,
      faqs,
      team_size,
      // Workshop fields
      workshop_description,
      workshop_outcome,
      workshop_type,
      // Tech Talk fields
      tech_talk_description,
      speaker_name,
      // Eligibility criteria
      eligibility_first_year,
      eligibility_second_year,
      eligibility_third_year,
      eligibility_fourth_year,
    } = req.body;

    // Validate required fields
    if (
      !cc_name ||
      !type ||
      !event_title ||
      !expected_capacity ||
      !duration ||
      !event_start_date ||
      !event_start_time ||
      !event_end_date ||
      !event_end_time ||
      expected_sponsorship === undefined ||
      !poc_name ||
      !poc_registration_number ||
      !poc_contact ||
      !preferred_venue
    ) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    // Validate event type
    const validTypes = ['tech_competition', 'hackathon', 'workshop', 'tech_talk'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid event type' });
    }

    // Validate contact number (should be 10 digits)
    if (!/^\d{10}$/.test(poc_contact)) {
      return res.status(400).json({ message: 'Contact number must be 10 digits' });
    }

    // Validate eligibility criteria
    if (!eligibility_first_year && !eligibility_second_year && 
        !eligibility_third_year && !eligibility_fourth_year) {
      return res.status(400).json({ message: 'At least one eligibility year must be selected' });
    }

    // Conditional validation based on event type
    if (type === 'tech_competition' || type === 'hackathon') {
      if (!competition_description || !competition_structure || !competition_rules || 
          !judgement_criteria || !team_size) {
        return res.status(400).json({ 
          message: 'Competition/Hackathon requires description, structure, rules, judgement criteria, and team size' 
        });
      }
    }

    if (type === 'workshop') {
      if (!workshop_description || !workshop_outcome || !workshop_type) {
        return res.status(400).json({ 
          message: 'Workshop requires description, outcome, and type' 
        });
      }
    }

    if (type === 'tech_talk') {
      if (!tech_talk_description || !speaker_name) {
        return res.status(400).json({ 
          message: 'Tech Talk requires description and speaker name' 
        });
      }
    }

    const proposal = await prisma.proposal.create({
      data: {
        cc_name,
        type,
        event_title,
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
        preferred_venue,
        // Tech Competition & Hackathon fields
        competition_description: competition_description || null,
        competition_structure: competition_structure || null,
        competition_rules: competition_rules || null,
        judgement_criteria: judgement_criteria || null,
        faqs: faqs || null,
        team_size: team_size || null,
        // Workshop fields
        workshop_description: workshop_description || null,
        workshop_outcome: workshop_outcome || null,
        workshop_type: workshop_type || null,
        // Tech Talk fields
        tech_talk_description: tech_talk_description || null,
        speaker_name: speaker_name || null,
        // Eligibility criteria
        eligibility_first_year: eligibility_first_year || false,
        eligibility_second_year: eligibility_second_year || false,
        eligibility_third_year: eligibility_third_year || false,
        eligibility_fourth_year: eligibility_fourth_year || false,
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