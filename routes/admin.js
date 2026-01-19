const express = require('express');
const Fuse = require('fuse.js');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();
const prisma = require('../config/prisma');

router.get('/status', authenticateToken, (req, res) => {
    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(email => email.trim());
    const isAdmin = adminEmails.includes(req.user.email);
    res.json({ isAdmin });
});

router.get('/options', authenticateToken, requireAdmin, async (req, res) => {
    try {

        const clubs = await prisma.proposal.findMany({
            select: { cc_name: true },
            distinct: ['cc_name'],
            orderBy: { cc_name: 'asc' }
        });

        res.json({
            success: true,
            clubs: clubs.map(c => c.cc_name)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching options' });
    }
});

router.get('/all-submissions', authenticateToken, requireAdmin, async (req, res) => {
    try {

        const {
            page = 1,
            limit = 10,
            search,
            type,
            club,
            status,
            start_date,
            is_overnight,
            sortField = 'date',
            sortDirection = 'desc'
        } = req.query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const offset = (pageNum - 1) * limitNum;

        const where = {};

        if (type && type !== 'all') where.type = type;
        if (club && club !== 'all') where.cc_name = club;
        if (status && status !== 'all') where.status = status;
        if (start_date) where.event_start_date = start_date;
        if (is_overnight !== undefined && is_overnight !== 'all') {
            where.is_overnight = is_overnight === 'yes';
        }

        let proposals = [];
        let totalCount = 0;

        if (search) {
            const allFiltered = await prisma.proposal.findMany({
                where,
                orderBy: { created_at: 'desc' }
            });

            const fuse = new Fuse(allFiltered, {
                keys: ['event_title', 'cc_name'],
                threshold: 0.4
            });

            const searchResults = fuse.search(search).map(r => r.item);
            totalCount = searchResults.length;

            let sortedResults = searchResults;
            if (sortField) {
                sortedResults.sort((a, b) => {
                    let valA, valB;
                    if (sortField === 'date') {
                        valA = new Date(a.event_start_date).getTime() || 0;
                        valB = new Date(b.event_start_date).getTime() || 0;
                    } else if (sortField === 'capacity') {
                        valA = a.expected_capacity;
                        valB = b.expected_capacity;
                    } else if (sortField === 'name') {
                        valA = a.event_title.toLowerCase();
                        valB = b.event_title.toLowerCase();
                    }

                    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
                    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
                    return 0;
                });
            }

            proposals = sortedResults.slice(offset, offset + limitNum);

        } else {
            totalCount = await prisma.proposal.count({ where });

            const orderBy = {};
            if (sortField === 'date') {
                orderBy.event_start_date = sortDirection;
            } else if (sortField === 'capacity') {
                orderBy.expected_capacity = sortDirection;
            } else if (sortField === 'name') {
                orderBy.event_title = sortDirection;
            } else {
                orderBy.created_at = 'desc';
            }

            proposals = await prisma.proposal.findMany({
                where,
                orderBy,
                skip: offset,
                take: limitNum
            });
        }

        const formattedProposals = proposals.map(p => {
            let structureDetails = {};
            if (p.type === 'tech_competition' || p.type === 'hackathon') {
                structureDetails = {
                    competition_structure: p.competition_structure,
                    competition_rules: p.competition_rules,
                    judgement_criteria: p.judgement_criteria,
                    faqs: p.faqs,
                    team_size: p.team_size
                };
            } else if (p.type === 'workshop') {
                structureDetails = {
                    workshop_outcome: p.workshop_outcome,
                    workshop_type: p.workshop_type
                };
            } else if (p.type === 'tech_talk') {
                structureDetails = {
                    speaker_name: p.speaker_name
                };
            }

            return {
                id: p.id,
                event_name: p.event_title,
                held_by: p.cc_name,
                collaborating_cc: p.collaborating_cc,
                type: p.type,
                status: p.status,
                logo_url: p.logo_url,
                description: p.description,
                ...structureDetails,
                duration: {
                    start_date: p.event_start_date,
                    end_date: p.event_end_date,
                    start_time: p.event_start_time,
                    end_time: p.event_end_time,
                    is_overnight: p.is_overnight
                },
                capacity: p.expected_capacity,
                preferred_venue: p.preferred_venue,
                poc: {
                    name: p.poc_name,
                    reg_no: p.poc_registration_number,
                    contact: p.poc_contact
                },
                financials: {
                    expected_sponsorship: p.expected_sponsorship,
                    expected_prize_money: p.expected_prize_money
                }
            };
        });

        res.json({
            success: true,
            pagination: {
                total: totalCount,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(totalCount / limitNum)
            },
            data: formattedProposals
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching proposals' });
    }
});

router.put('/proposal/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {

        const { status } = req.body;
        const validStatuses = ['pending', 'approved', 'rejected', 'under_consideration'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const updatedProposal = await prisma.proposal.update({
            where: {
                id: req.params.id
            },
            data: {
                status
            }
        });

        res.json({
            success: true,
            message: 'Proposal status updated successfully',
            data: updatedProposal
        });
    } catch (error) {
        console.error('Error updating proposal status:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating proposal status'
        });
    }
});

router.put('/proposal/:id/logistics', authenticateToken, requireAdmin, async (req, res) => {
    try {

        const {
            event_start_date,
            event_start_time,
            event_end_date,
            event_end_time,
            preferred_venue
        } = req.body;

        if (!event_start_date || !event_start_time || !event_end_date || !event_end_time || !preferred_venue) {
            return res.status(400).json({
                success: false,
                message: 'All logistics fields are required'
            });
        }

        const updatedProposal = await prisma.proposal.update({
            where: {
                id: req.params.id
            },
            data: {
                event_start_date,
                event_start_time,
                event_end_date,
                event_end_time,
                preferred_venue
            }
        });

        res.json({
            success: true,
            message: 'Proposal logistics updated successfully',
            data: updatedProposal
        });
    } catch (error) {
        console.error('Error updating proposal logistics:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating proposal logistics'
        });
    }
});

module.exports = router;
