const express = require('express');
const Fuse = require('fuse.js');
const router = express.Router();
const prisma = require('../config/prisma');

const parseDateTime = (dateStr, timeStr) => {
    if (!dateStr || !timeStr) return null;
    let date = new Date(`${dateStr}T${timeStr}`);
    if (!isNaN(date.getTime())) return date;

    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (!match) return null;

    let hours = parseInt(match[1]);
    if (match[3]?.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (match[3]?.toUpperCase() === 'AM' && hours === 12) hours = 0;

    date = new Date(`${dateStr}T${hours.toString().padStart(2, '0')}:${match[2]}:00`);
    return isNaN(date.getTime()) ? null : date;
};

const calcDuration = (e) => {
    const start = parseDateTime(e.event_start_date, e.event_start_time);
    const end = parseDateTime(e.event_end_date, e.event_end_time);
    if (start && end && end > start) return (end - start) / 3600000;
    return e.duration;
};

const SELECT = {
    id: true, logo_url: true, event_title: true, cc_name: true, type: true,
    event_start_date: true, event_end_date: true, event_start_time: true,
    event_end_time: true, description: true, duration: true, preferred_venue: true, team_size: true,
    expected_prize_money: true, collaborating_cc: true
};

router.get('/events', async (req, res) => {
    try {
        const { search, date, start_date, end_date, start_time, end_time, duration, type, min_capacity, max_capacity, team_size, expected_prize_money, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page), limitNum = parseInt(limit), offset = (pageNum - 1) * limitNum;
        const durationFilter = duration ? parseInt(duration) : null;

        const where = { status: 'approved' };
        if (date) where.event_start_date = date;
        else {
            if (start_date) where.event_start_date = { gte: start_date };
            if (end_date) where.event_end_date = { lte: end_date };
        }
        if (start_time) where.event_start_time = { gte: start_time };
        if (end_time) where.event_end_time = { lte: end_time };
        if (type) {
            const types = Array.isArray(type) ? type : type.split(',');
            where.type = types.length > 1 ? { in: types } : types[0];
        }
        if (min_capacity || max_capacity) {
            where.expected_capacity = {};
            if (min_capacity) where.expected_capacity.gte = parseInt(min_capacity);
            if (max_capacity) where.expected_capacity.lte = parseInt(max_capacity);
        }
        if (team_size) where.team_size = { contains: team_size, mode: 'insensitive' };
        if (expected_prize_money) where.expected_prize_money = { not: null };

        const hasFilters = search || date || start_date || end_date || start_time || end_time || duration || type || min_capacity || max_capacity || team_size;
        let events = [], totalCount = 0;

        if (!hasFilters) {
            // Fetch all events with titles for fixed ordering
            const allEvents = await prisma.proposal.findMany({ where, select: { ...SELECT } });

            const fixedPositions = {
                'Hexathon': 4,
                'ModelArena': 8,
                'BattleCode': 13,
                "DevSOC'26": 22
            };


            const fixedEvents = {};
            const otherEvents = [];

            for (const event of allEvents) {
                const title = event.event_title?.trim();
                if (fixedPositions.hasOwnProperty(title)) {
                    fixedEvents[title] = event;
                } else {
                    otherEvents.push(event);
                }
            }

            const numFixed = Object.keys(fixedEvents).length;
            const numOthers = otherEvents.length;
            const maxFixedPos = Math.max(...Object.values(fixedPositions));
            const totalSlots = Math.max(maxFixedPos + 1, numFixed + numOthers);


            const finalEvents = [];
            const usedIndices = new Set();

            for (const [title, pos] of Object.entries(fixedPositions)) {
                if (fixedEvents[title] && pos < totalSlots) {
                    finalEvents[pos] = fixedEvents[title];
                    usedIndices.add(pos);
                }
            }

            let otherIdx = 0;
            for (let i = 0; i < totalSlots && otherIdx < otherEvents.length; i++) {
                if (!usedIndices.has(i)) {
                    finalEvents[i] = otherEvents[otherIdx];
                    otherIdx++;
                }
            }

            const cleanEvents = finalEvents.filter(e => e !== undefined);

            totalCount = cleanEvents.length;
            events = cleanEvents.slice(offset, offset + limitNum);
        } else {
            events = await prisma.proposal.findMany({ where, select: SELECT, orderBy: { event_start_date: 'asc' } });
            if (search) {
                const fuse = new Fuse(events, { keys: ['event_title', 'cc_name'], threshold: 0.4 });
                events = fuse.search(search).map(r => r.item);
            }
            if (durationFilter) events = events.filter(e => calcDuration(e) <= durationFilter);
            totalCount = events.length;
            events = events.slice(offset, offset + limitNum);
        }

        res.json({
            success: true,
            pagination: { total: totalCount, page: pageNum, limit: limitNum, totalPages: Math.ceil(totalCount / limitNum) },
            data: events.map(e => ({
                id: e.id, logo_link: e.logo_url, event_name: e.event_title, cc_name: e.cc_name,
                event_type: e.type, start_date: e.event_start_date, end_date: e.event_end_date,
                start_time: e.event_start_time, end_time: e.event_end_time, description: e.description,
                duration: calcDuration(e), venue: e.preferred_venue, team_size: e.team_size,
                prize_money: e.expected_prize_money, collaborating_cc: e.collaborating_cc
            }))
        });
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ success: false, message: 'Error fetching events' });
    }
});

router.get('/events/:id', async (req, res) => {
    try {
        const e = await prisma.proposal.findUnique({ where: { id: req.params.id } });
        if (!e) return res.status(404).json({ success: false, message: 'Event not found' });

        const mappedEvent = {
            id: e.id,
            logo_link: e.logo_url,
            event_name: e.event_title,
            cc_name: e.cc_name,
            collaborating_cc: e.collaborating_cc,
            event_type: e.type,
            start_date: e.event_start_date,
            end_date: e.event_end_date,
            start_time: e.event_start_time,
            end_time: e.event_end_time,
            description: e.description,
            duration: calcDuration(e),
            venue: e.preferred_venue,
            team_size: e.team_size,
            prize_money: e.expected_prize_money,
            is_overnight: e.is_overnight,
            competition_rules: e.competition_rules,
            competition_structure: e.competition_structure,
            judgement_criteria: e.judgement_criteria,
            faqs: e.faqs,
            speaker_name: e.speaker_name,
            workshop_outcome: e.workshop_outcome,
            workshop_type: e.workshop_type
        };

        res.json({ success: true, data: mappedEvent });
    } catch (error) {
        console.error('Error fetching event:', error);
        res.status(500).json({ success: false, message: 'Error fetching event' });
    }
});

module.exports = router;
