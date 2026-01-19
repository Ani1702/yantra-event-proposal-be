const express = require('express');

const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const prisma = require('../config/prisma');

// Get all proposals (admin) or user's own proposals
// router.get('/', authenticateToken, async (req, res) => {
//   try {
//     const proposals = await prisma.proposal.findMany({
//       orderBy: {
//         created_at: 'desc'
//       }
//     });

//     res.json({
//       success: true,
//       count: proposals.length,
//       data: proposals
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Error fetching proposals'
//     });
//   }
// });

router.get('/my-proposals', authenticateToken, async (req, res) => {
  try {
    const proposals = await prisma.proposal.findMany({
      where: {
        submitted_by: req.user.email
      },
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
      message: 'Error fetching your proposals'
    });
  }
});

// Create a new proposal
// router.post('/', authenticateToken, async (req, res) => {
//   try {
//     const {
//       cc_name,
//       type,
//       event_title,
//       expected_capacity,
//       duration,
//       event_start_date,
//       event_start_time,
//       event_end_date,
//       event_end_time,
//       expected_sponsorship,
//       expected_prize_money,
//       is_overnight,
//       poc_name,
//       poc_registration_number,
//       poc_contact,
//       collaborating_cc,
//       preferred_venue,
//       // Common field for all event types
//       description,
//       // Tech Competition & Hackathon fields
//       competition_structure,
//       competition_rules,
//       judgement_criteria,
//       faqs,
//       team_size,
//       // Workshop fields
//       workshop_outcome,
//       workshop_type,
//       // Tech Talk fields
//       speaker_name,
//       // Eligibility criteria
//       eligibility_first_year,
//       eligibility_second_year,
//       eligibility_third_year,
//       eligibility_fourth_year,
//     } = req.body;

//     // Validate required fields
//     if (
//       !cc_name ||
//       !type ||
//       !event_title ||
//       !expected_capacity ||
//       !duration ||
//       !event_start_date ||
//       !event_start_time ||
//       !event_end_date ||
//       !event_end_time ||
//       expected_sponsorship === undefined ||
//       !poc_name ||
//       !poc_registration_number ||
//       !poc_contact ||
//       !preferred_venue
//     ) {
//       return res.status(400).json({ message: 'All required fields must be provided' });
//     }

//     // Validate event type
//     const validTypes = ['tech_competition', 'hackathon', 'workshop', 'tech_talk'];
//     if (!validTypes.includes(type)) {
//       return res.status(400).json({ message: 'Invalid event type' });
//     }

//     // Validate contact number (should be 10 digits)
//     if (!/^\d{10}$/.test(poc_contact)) {
//       return res.status(400).json({ message: 'Contact number must be 10 digits' });
//     }

//     // Validate eligibility criteria
//     if (!eligibility_first_year && !eligibility_second_year &&
//       !eligibility_third_year && !eligibility_fourth_year) {
//       return res.status(400).json({ message: 'At least one eligibility year must be selected' });
//     }

//     // Conditional validation based on event type
//     if (type === 'tech_competition' || type === 'hackathon') {
//       if (!description || !competition_structure || !competition_rules ||
//         !judgement_criteria || !faqs || !team_size) {
//         return res.status(400).json({
//           message: 'Competition/Hackathon requires description, structure, rules, judgement criteria, FAQs, and team size'
//         });
//       }
//     }

//     if (type === 'workshop') {
//       if (!description || !workshop_outcome || !workshop_type) {
//         return res.status(400).json({
//           message: 'Workshop requires description, outcome, and type'
//         });
//       }
//     }

//     if (type === 'tech_talk') {
//       if (!description || !speaker_name) {
//         return res.status(400).json({
//           message: 'Tech Talk requires description and speaker name'
//         });
//       }
//     }

//     const proposal = await prisma.proposal.create({
//       data: {
//         cc_name,
//         type,
//         event_title,
//         expected_capacity: parseInt(expected_capacity),
//         duration: parseInt(duration),
//         event_start_date,
//         event_start_time,
//         event_end_date,
//         event_end_time,
//         expected_sponsorship: parseInt(expected_sponsorship),
//         expected_prize_money: expected_prize_money ? parseInt(expected_prize_money) : null,
//         is_overnight: is_overnight || false,
//         poc_name,
//         poc_registration_number,
//         poc_contact,
//         collaborating_cc: collaborating_cc || null,
//         preferred_venue,
//         // Common field for all event types
//         description: description || null,
//         // Tech Competition & Hackathon fields
//         competition_structure: competition_structure || null,
//         competition_rules: competition_rules || null,
//         judgement_criteria: judgement_criteria || null,
//         faqs: faqs || null,
//         team_size: team_size || null,
//         // Workshop fields
//         workshop_outcome: workshop_outcome || null,
//         workshop_type: workshop_type || null,
//         // Tech Talk fields
//         speaker_name: speaker_name || null,
//         // Eligibility criteria
//         eligibility_first_year: eligibility_first_year || false,
//         eligibility_second_year: eligibility_second_year || false,
//         eligibility_third_year: eligibility_third_year || false,
//         eligibility_fourth_year: eligibility_fourth_year || false,
//         submitted_by: req.user.email,
//       },
//     });

//     res.status(201).json({
//       message: 'Proposal submitted successfully',
//       proposal,
//     });
//   } catch (error) {
//     console.error('Error creating proposal:', error);
//     console.error('Error details:', error.message);
//     console.error('Error stack:', error.stack);
//     res.status(500).json({
//       message: 'Error submitting proposal',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// });

// // Update a proposal
// router.put('/:id', authenticateToken, async (req, res) => {
//   try {
//     const proposal = await prisma.proposal.findUnique({
//       where: {
//         id: req.params.id
//       }
//     });

//     if (!proposal) {
//       return res.status(404).json({
//         success: false,
//         message: 'Proposal not found'
//       });
//     }

//     // Check if the user is the owner of the proposal
//     if (proposal.submitted_by !== req.user.email) {
//       return res.status(403).json({
//         success: false,
//         message: 'You are not authorized to update this proposal'
//       });
//     }

//     const {
//       cc_name,
//       type,
//       event_title,
//       expected_capacity,
//       duration,
//       event_start_date,
//       event_start_time,
//       event_end_date,
//       event_end_time,
//       expected_sponsorship,
//       expected_prize_money,
//       is_overnight,
//       poc_name,
//       poc_registration_number,
//       poc_contact,
//       collaborating_cc,
//       preferred_venue,
//       description,
//       competition_structure,
//       competition_rules,
//       judgement_criteria,
//       faqs,
//       team_size,
//       workshop_outcome,
//       workshop_type,
//       speaker_name,
//       eligibility_first_year,
//       eligibility_second_year,
//       eligibility_third_year,
//       eligibility_fourth_year,
//     } = req.body;

//     // Validate contact number if provided
//     if (poc_contact && !/^\d{10}$/.test(poc_contact)) {
//       return res.status(400).json({ message: 'Contact number must be 10 digits' });
//     }

//     const updatedProposal = await prisma.proposal.update({
//       where: {
//         id: req.params.id
//       },
//       data: {
//         cc_name,
//         type,
//         event_title,
//         expected_capacity: expected_capacity ? parseInt(expected_capacity) : proposal.expected_capacity,
//         duration: duration ? parseInt(duration) : proposal.duration,
//         event_start_date,
//         event_start_time,
//         event_end_date,
//         event_end_time,
//         expected_sponsorship: expected_sponsorship ? parseInt(expected_sponsorship) : proposal.expected_sponsorship,
//         expected_prize_money: expected_prize_money ? parseInt(expected_prize_money) : null,
//         is_overnight: is_overnight !== undefined ? is_overnight : proposal.is_overnight,
//         poc_name,
//         poc_registration_number,
//         poc_contact,
//         collaborating_cc: collaborating_cc || null,
//         preferred_venue,
//         description: description || null,
//         competition_structure: competition_structure || null,
//         competition_rules: competition_rules || null,
//         judgement_criteria: judgement_criteria || null,
//         faqs: faqs || null,
//         team_size: team_size || null,
//         workshop_outcome: workshop_outcome || null,
//         workshop_type: workshop_type || null,
//         speaker_name: speaker_name || null,
//         eligibility_first_year: eligibility_first_year !== undefined ? eligibility_first_year : proposal.eligibility_first_year,
//         eligibility_second_year: eligibility_second_year !== undefined ? eligibility_second_year : proposal.eligibility_second_year,
//         eligibility_third_year: eligibility_third_year !== undefined ? eligibility_third_year : proposal.eligibility_third_year,
//         eligibility_fourth_year: eligibility_fourth_year !== undefined ? eligibility_fourth_year : proposal.eligibility_fourth_year,
//       },
//     });

//     res.json({
//       success: true,
//       message: 'Proposal updated successfully',
//       data: updatedProposal
//     });
//   } catch (error) {
//     console.error('Error updating proposal:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Error updating proposal'
//     });
//   }
// });

// router.delete('/:id', authenticateToken, async (req, res) => {
//   try {
//     const proposal = await prisma.proposal.findUnique({
//       where: {
//         id: req.params.id
//       }
//     });

//     if (!proposal) {
//       return res.status(404).json({
//         success: false,
//         message: 'Proposal not found'
//       });
//     }

//     // Check if the user is the owner of the proposal
//     if (proposal.submitted_by !== req.user.email) {
//       return res.status(403).json({
//         success: false,
//         message: 'You are not authorized to delete this proposal'
//       });
//     }

//     await prisma.proposal.delete({
//       where: {
//         id: req.params.id
//       }
//     });

//     res.json({
//       success: true,
//       message: 'Proposal deleted successfully'
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Error deleting proposal'
//     });
//   }
// });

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

// Upload logo
router.post('/upload-logo', authenticateToken, async (req, res) => {
  try {
    const { proposalId, logoUrl } = req.body;

    if (!proposalId || !logoUrl) {
      return res.status(400).json({
        success: false,
        message: 'Proposal ID and Logo URL are required'
      });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId }
    });

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    if (proposal.submitted_by !== req.user.email) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this proposal'
      });
    }

    const updatedProposal = await prisma.proposal.update({
      where: { id: proposalId },
      data: { logo_url: logoUrl }
    });

    res.json({
      success: true,
      message: 'Logo uploaded successfully',
      data: updatedProposal
    });
  } catch (error) {
    console.error('Error uploading logo:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading logo'
    });
  }
});

// Show logo
router.get('/show-logo', authenticateToken, async (req, res) => {
  try {
    const { proposalId } = req.query;

    if (!proposalId) {
      return res.status(400).json({
        success: false,
        message: 'Proposal ID is required'
      });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId }
    });

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Allow owner or admin to view
    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(email => email.trim());
    if (proposal.submitted_by !== req.user.email && !adminEmails.includes(req.user.email)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      logoUrl: proposal.logo_url
    });
  } catch (error) {
    console.error('Error fetching logo:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching logo'
    });
  }
});

module.exports = router;