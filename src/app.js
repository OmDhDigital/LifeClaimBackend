require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');

const { sessionConfig, getKeycloak } = require('./middleware/keycloak');
const errorHandler = require('./middleware/errorHandlerMiddlewarerEF');

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const rolesRoutes = require('./routes/rolesRoutes');
const mailRoutes = require('./routes/mail');
const attachmentRoutes = require('./routes/attachment');
const policyRoutes = require('./routes/policyRoutes');
const countriesRoute = require('./routes/countriesRoute');
const statesRoutes = require('./routes/statesRoutes');
const caseReasonsRoutes = require('./routes/caseReasonsRoutes');
const agentRepudiationRoutes = require('./routes/agentRepudiationRoutes');
const historySearchRoutes = require('./routes/historySearchRoutes');
const claimSearchRoutes = require('./routes/claimSearchRoutes');
const trapScoreRoutes = require('./routes/trapScoreRoutes');
const poolSelectionRoutes = require('./routes/poolSelectionRoutes');
const assessorFetchRoutes = require('./routes/assessorFetchRoutes');
const calculateAmountRoutes = require('./routes/calculateAmountRoutes');
const causeEventRoutes = require('./routes/causeEventRoutes');
const commonRoutes = require('./routes/commonRoutes');
const registerClaimRoutes = require('./routes/registerClaimRoutes');
const claimsRoutes = require('./routes/claimsRoutes');
const systemDecisionRoutes = require('./routes/systemDecisionRoutes');
const assessmentQuestionsRoutes = require('./routes/assessmentQuestionsRoutes');
const documentListRoutes = require('./routes/documentListRoutes');
const UploadedDocumentRoutes = require('./routes/UploadedDocumentRoutes');
const documentUploadRoutes = require('./routes/documentUploadRoutes');
const capsAddDetailsRoutes = require('./routes/add/capsAddDetailsRoutes');
const fraudPreventionRoutes = require('./routes/fraudPreventionRoutes');
const txnDetailsRoutes = require('./routes/txnDetailsRoutes');
const dashboardActivityRoutes = require('./routes/dashboardActivityRoutes');
const adminRoutes = require('./routes/adminRoutes');
const requirementRoutes = require('./routes/requirementRoutes');

const app = express();

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://www.google.com', 'https://www.gstatic.com'],
        frameSrc: [
          "'self'",
          'https://www.google.com',
          'https://recaptcha.net',
          'https://www.recaptcha.net',
          'https://recaptcha.google.com',
        ],
        connectSrc: [
          "'self'",
          'https://www.google.com',
          'https://recaptcha.net',
          'http://192.168.60.16:3015',
        ],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
      },
    },
  })
);

app.use(helmet.frameguard({ action: 'sameorigin' }));

// Cache control
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// CORS
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://192.168.60.16:3000'],
    credentials: true,
  })
);

// Body parsing
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Session + Keycloak
const session = require('express-session');
app.use(session(sessionConfig));
const keycloak = getKeycloak();
app.use(keycloak.middleware());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/role', rolesRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/attachment', attachmentRoutes);
app.use('/api/policy', policyRoutes);
app.use('/api/countries', countriesRoute);
app.use('/api/states', statesRoutes);
app.use('/api/case-reasons', caseReasonsRoutes);
app.use('/api/agentRepudiation', agentRepudiationRoutes);
app.use('/api/history-search', historySearchRoutes);
app.use('/api/claim-search', claimSearchRoutes);
app.use('/api/trap-score', trapScoreRoutes);
app.use('/api/pool-selection', poolSelectionRoutes);
app.use('/api/assessor-fetch', assessorFetchRoutes);
app.use('/api/calculate-amount', calculateAmountRoutes);
app.use('/api/cause-event', causeEventRoutes);
app.use('/api/app', commonRoutes);
app.use('/api/register-claim', registerClaimRoutes);
app.use('/api/claims', claimsRoutes);
app.use('/api/systemDec', systemDecisionRoutes);
app.use('/api/assessment-questions', assessmentQuestionsRoutes);
app.use('/api/documents', documentListRoutes);
app.use('/api/uploaded', UploadedDocumentRoutes);
app.use('/api/upload', documentUploadRoutes);
app.use('/api/document', documentUploadRoutes);
app.use('/api/capsAddDetails', capsAddDetailsRoutes);
app.use('/api/case-search', capsAddDetailsRoutes);
app.use('/api/Assessment', capsAddDetailsRoutes);
app.use('/api/caseassignment', capsAddDetailsRoutes);
app.use('/api/case-assignment', capsAddDetailsRoutes);
app.use('/api/fraudprevention', fraudPreventionRoutes);
app.use('/api/txn', txnDetailsRoutes);
app.use('/api/dashboard', dashboardActivityRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/requirements', requirementRoutes);

// Keycloak test routes
app.get('/api/secure/test', keycloak.protect(), (req, res) => {
  res.json({ message: 'Keycloak token valid', token: req.kauth?.grant?.access_token?.content });
});

app.get('/api/secure/pre-assessor', keycloak.protect('realm:Pre Assessor'), (req, res) => {
  res.json({ message: 'Pre Assessor access confirmed' });
});

// SIT mode: serve React build
if (process.env.ENVIRONMENT === 'SIT') {
  const buildPath = path.join(__dirname, '../../life-claim-frontend/build');
  app.use(express.static(buildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

// Global error handler
app.use(errorHandler);

module.exports = app;
