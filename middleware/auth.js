const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    const email = user.email;
    if (!email) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token: email not found'
      });
    }

    if (!email.endsWith('@vitstudent.ac.in') && !email.endsWith('@vit.ac.in')) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Only VIT student emails are allowed'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const requireAdmin = (req, res, next) => {
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(email => email.trim());
  if (!req.user || !adminEmails.includes(req.user.email)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Authorized personnel only.'
    });
  }
  next();
};

module.exports = { authenticateToken, requireAdmin };
