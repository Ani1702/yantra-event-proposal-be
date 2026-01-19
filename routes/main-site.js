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
            page = 1
        } = req.query;

        const limit = 10;
        const pageNum = parseInt(page);
        const offset = (pageNum - 1) * limit;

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

        // Fields to select
        const select = {
            id: true,
            logo_url: true,
            event_title: true, 
            cc_name: true,
            type: true,        
            event_start_date: true,
            event_end_date: true,
            description: true,
            duration: true,
            preferred_venue: true, 
            team_size: true
        };

        let events = [];
        let totalCount = 0;

        if (search) {
        
            const allFilteredEvents = await prisma.proposal.findMany({
                where,
                select,
                orderBy: {
                    event_start_date: 'asc'
                }
            });

            const options = {
                keys: ['event_title', 'cc_name'],
                threshold: 0.4,
                includeScore: true
            };

            const fuse = new Fuse(allFilteredEvents, options);
            const result = fuse.search(search);

            const fusedEvents = result.map(res => res.item);

            totalCount = fusedEvents.length;

            events = fusedEvents.slice(offset, offset + limit);

        } else {
            
            totalCount = await prisma.proposal.count({ where });

            events = await prisma.proposal.findMany({
                where,
                select,
                orderBy: {
                    event_start_date: 'asc'
                },
                skip: offset,
                take: limit
            });
        }

   
        const mappedEvents = events.map(e => ({
            id: e.id,
            logo_link: e.logo_url,
            event_name: e.event_title,
            cc_name: e.cc_name,
            event_type: e.type,
            start_date: e.event_start_date,
            end_date: e.event_end_date,
            description: e.description,
            duration: e.duration,
            venue: e.preferred_venue,
            team_size: e.team_size
        }));

        res.json({
            success: true,
            pagination: {
                total: totalCount,
                page: pageNum,
                limit: limit,
                totalPages: Math.ceil(totalCount / limit)
            },
            data: mappedEvents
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
