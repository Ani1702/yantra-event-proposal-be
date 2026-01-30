const express = require('express');
const Fuse = require('fuse.js');

const router = express.Router();
const prisma = require('../config/prisma');

router.get('/events', async (req, res) => {
    try {
        const {
            search,
            date,
            start_date,
            end_date,
            start_time,
            end_time,
            duration,
            type,
            min_capacity,
            max_capacity,
            team_size,
            page = 1,
            limit = 10
        } = req.query;


        const limitNum = parseInt(limit);
        const pageNum = parseInt(page);
        const offset = (pageNum - 1) * limitNum;

        const where = {
        };

        if (date) {
            where.event_start_date = date;
        } else {
            if (start_date) where.event_start_date = start_date;
            if (end_date) where.event_end_date = end_date;
        }

        if (start_time) where.event_start_time = start_time;
        if (end_time) where.event_end_time = end_time;

        if (duration) {
            where.duration = parseInt(duration);
        }

        if (type) {
            if (Array.isArray(type)) {
                where.type = { in: type };
            } else if (type.includes(',')) {
                where.type = { in: type.split(',') };
            } else {
                where.type = type;
            }
        }

        if (min_capacity || max_capacity) {
            where.expected_capacity = {};
            if (min_capacity) where.expected_capacity.gte = parseInt(min_capacity);
            if (max_capacity) where.expected_capacity.lte = parseInt(max_capacity);
        }

        if (team_size) {
            where.team_size = { contains: team_size, mode: 'insensitive' };
        }

        const select = {
            id: true,
            logo_url: true,
            event_title: true,
            cc_name: true,
            type: true,
            event_start_date: true,
            event_end_date: true,
            event_start_time: true,
            event_end_time: true,
            description: true,
            duration: true,
            preferred_venue: true,
            team_size: true
        };

        let events = [];
        let totalCount = 0;

        const hasFilters = search || date || start_date || end_date || start_time || end_time || duration || type || min_capacity || max_capacity || team_size;

        if (!hasFilters) {

            const allIds = await prisma.proposal.findMany({
                where,
                select: { id: true }
            });

            totalCount = allIds.length;


            for (let i = allIds.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [allIds[i], allIds[j]] = [allIds[j], allIds[i]];
            }

            const pagedIds = allIds.slice(offset, offset + limitNum).map(item => item.id);


            const fetchedEvents = await prisma.proposal.findMany({
                where: {
                    id: { in: pagedIds }
                },
                select
            });


            events = pagedIds.map(id => fetchedEvents.find(e => e.id === id)).filter(Boolean);

        } else if (search) {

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

            events = fusedEvents.slice(offset, offset + limitNum);

        } else {

            totalCount = await prisma.proposal.count({ where });

            events = await prisma.proposal.findMany({
                where,
                select,
                orderBy: {
                    event_start_date: 'asc'
                },
                skip: offset,
                take: limitNum
            });
        }


        const mappedEvents = events.map(e => {
            let calculatedDuration = e.duration;
            try {
                // Helper to parse time string which might be 24h "HH:MM" or 12h "HH:MM AM/PM"
                const parseDateTime = (dStr, tStr) => {
                    if (!dStr || !tStr) return null;

                    // Try direct ISO (works for 24h HH:MM)
                    let attempt = new Date(`${dStr}T${tStr}`);
                    if (!isNaN(attempt.getTime())) return attempt;

                    // Handle 12h format manually
                    const timeParts = tStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
                    if (timeParts) {
                        let hours = parseInt(timeParts[1]);
                        let minutes = parseInt(timeParts[2]);
                        let meridian = timeParts[3];

                        if (meridian) {
                            if (meridian.toUpperCase() === 'PM' && hours < 12) hours += 12;
                            if (meridian.toUpperCase() === 'AM' && hours === 12) hours = 0;
                        }

                        const isoTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
                        attempt = new Date(`${dStr}T${isoTime}`);
                        if (!isNaN(attempt.getTime())) return attempt;
                    }
                    return null;
                };

                const start = parseDateTime(e.event_start_date, e.event_start_time);
                const end = parseDateTime(e.event_end_date, e.event_end_time);

                if (start && end) {
                    const diffMs = end - start;
                    const diffMinutes = Math.floor(diffMs / (1000 * 60));
                    if (diffMinutes > 0) {
                        calculatedDuration = diffMinutes;
                    }
                }
            } catch (err) {
                console.error("Error calculating duration for event:", e.id, err);
            }

            return {
                id: e.id,
                logo_link: e.logo_url,
                event_name: e.event_title,
                cc_name: e.cc_name,
                event_type: e.type,
                start_date: e.event_start_date,
                end_date: e.event_end_date,
                start_time: e.event_start_time,
                end_time: e.event_end_time,
                description: e.description,
                duration: calculatedDuration / 60, // Using the calculated duration
                venue: e.preferred_venue,
                team_size: e.team_size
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
