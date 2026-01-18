const express = require('express');
const Fuse = require('fuse.js');

const router = express.Router();
const prisma = require('../config/prisma');

router.get('/events', async (req, res) => {
    try {
        const {
            search,
            date,
            type,
            min_capacity,
            max_capacity,
            team_size,
        } = req.query;

        
        const where = {
            status: 'pending' || 'approved'
        };

        if (date) {
            where.event_start_date = date;
        }

        if (type) {
            where.type = type;
        }

        if (min_capacity || max_capacity) {
            where.expected_capacity = {};
            if (min_capacity) where.expected_capacity.gte = parseInt(min_capacity);
            if (max_capacity) where.expected_capacity.lte = parseInt(max_capacity);
        }

        if (team_size) {
            where.team_size = { contains: team_size, mode: 'insensitive' };
        }

        let events = await prisma.proposal.findMany({
            where,
            orderBy: {
                event_start_date: 'asc'
            }
        });

        if (search) {
            const options = {
                keys: ['event_title', 'cc_name'],
                threshold: 0.4, 
                includeScore: true
            };

            const fuse = new Fuse(events, options);
            const result = fuse.search(search);

         
            events = result.map(res => res.item);
        }

        res.json({
            success: true,
            count: events.length,
            data: events
        });
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching events'
        });
    }
});

router.get('/events/:id', async (req, res) => {
    try {
        const event = await prisma.proposal.findUnique({
            where: {
                id: req.params.id
            }
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        res.json({
            success: true,
            data: event
        });
    } catch (error) {
        console.error('Error fetching event:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching event'
        });
    }
});

module.exports = router;
