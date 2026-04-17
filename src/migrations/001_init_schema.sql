-- ============================================================
--  Life Claims Platform — Full Schema
--  Database: life_claim
--  Engine:   MySQL 8+
--  Run via:  npm run migrate
-- ============================================================

CREATE DATABASE IF NOT EXISTS life_claim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE life_claim;

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                 INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username           VARCHAR(100)   NOT NULL UNIQUE,
  first_Name         VARCHAR(100)   NOT NULL,
  last_Name          VARCHAR(100)   NOT NULL,
  email              VARCHAR(255)   NOT NULL,
  phoneNumber        VARCHAR(20)    NOT NULL,
  active             TINYINT(1)     NOT NULL DEFAULT 1,
  created_On         DATETIME       DEFAULT CURRENT_TIMESTAMP,
  created_By         VARCHAR(100)   NOT NULL,
  password           VARCHAR(255)   NOT NULL,
  roles              JSON,
  failed_attempts    INT            DEFAULT 0,
  lockout_until      DATETIME,
  current_session_id VARCHAR(100)
) ENGINE=InnoDB;

-- ─── Roles ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
  ID          INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ROLE_NAME   VARCHAR(100) NOT NULL UNIQUE,
  DESCRIPTION VARCHAR(255),
  CREATED_AT  DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ─── Claim sequence (atomic counter) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claim_sequence (
  ID     INT         NOT NULL,
  SEQ_NO VARCHAR(20) NOT NULL,
  PRIMARY KEY (ID)
) ENGINE=InnoDB;

-- ─── Claims (master) ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claims (
  CLAIM_ID                INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CASE_ID                 INT,
  POLICY_ID               VARCHAR(100),
  CLAIM_NUMBER            VARCHAR(50)    UNIQUE,
  STATUS                  VARCHAR(50),
  ROLE                    VARCHAR(50),
  ASSIGNED_TO             VARCHAR(255),
  ASSESSMENT_USERNAME     VARCHAR(100),
  APPROVER_USERNAME       VARCHAR(100),
  ASSESSMENT_USERID       VARCHAR(50),
  APPROVER_USERID         VARCHAR(50),
  CLAIM_TYPE              VARCHAR(50),
  CLAIM_STATUS            VARCHAR(50),
  POLICY_STATUS           VARCHAR(10),
  INITIATION_DATE         DATETIME,
  DATE_OF_DEATH           DATETIME,
  DATE_OF_DISABILITY      DATETIME,
  DATE_OF_ACCIDENT        DATETIME,
  DECLARED_BY_DOCTOR      VARCHAR(255),
  FIR_PM_RECEIVED         VARCHAR(255),
  SOURCE                  VARCHAR(50),
  PLACE_OF_CLAIM          VARCHAR(100),
  CREATED_AT              DATETIME,
  CREATED_BY              VARCHAR(100),
  MODIFIED_AT             DATETIME,
  MODIFIED_BY             VARCHAR(100),
  DEATHFLAG               TINYINT(1),
  EARLY_CLAIM             TINYINT(1),
  ADBR_FLAG               TINYINT(1),
  IIB_ENQUIRY_CHECK       TINYINT(1),
  DMS_FLAG                TINYINT(1),
  COVID_DIAGNOSIS_DATE    DATETIME,
  PARTIALPAYOUT_DECISION  VARCHAR(100),
  PRODUCT_CODE            VARCHAR(50),
  PRODUCT_TYPE            VARCHAR(50),
  CHANNEL                 VARCHAR(50),
  BRANCH_CODE             VARCHAR(50),
  BRANCH_NAME             VARCHAR(100),
  ZONE                    VARCHAR(50),
  REGION                  VARCHAR(50),
  ADVISOR_CODE            VARCHAR(50),
  ADVISOR_NAME            VARCHAR(100),
  UM_CODE                 VARCHAR(50),
  PREMIUM_PAID_YEAR       VARCHAR(20),
  POLICY_AGE              VARCHAR(20),
  POLICY_STATUS_ON_DOD    VARCHAR(50),
  HNI_FLAG                TINYINT(1),
  TRAP_SCORE              DOUBLE,
  PORTFOLIO               VARCHAR(50),
  INTIMATION_DATE         DATETIME,
  AGENT_CATEGORY          VARCHAR(50),
  CAUSE_OF_DEATH          VARCHAR(255),
  OCC_CATEGORY            VARCHAR(100),
  GENDER                  VARCHAR(10),
  EDUCATION               VARCHAR(100),
  ADVISOR_CATEGORY        VARCHAR(100),
  ADVISOR_CLUB            VARCHAR(100),
  INTIMATION_SOURCE       VARCHAR(100),
  CLAIM_REPUDIATIONS      INT,
  INDEX idx_claims_policy   (POLICY_ID),
  INDEX idx_claims_status   (STATUS),
  INDEX idx_claims_assigned (ASSIGNED_TO),
  INDEX idx_claims_created  (CREATED_AT)
) ENGINE=InnoDB;

-- ─── Status History ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS STATUS_HISTORY (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50)  NOT NULL,
  POLICY_NUMBER VARCHAR(50) NOT NULL,
  MODIFIED_BY  VARCHAR(100) NOT NULL,
  MODIFIED_ON  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CREATED_ON   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CREATED_BY   VARCHAR(20),
  STATUS       VARCHAR(50)  NOT NULL,
  DECISION     VARCHAR(255),
  REMARKS      VARCHAR(255),
  INDEX idx_sh_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Intimation Detail ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS intimation_detail (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  INTIMATION_DATE  DATETIME,
  INTIMATION_MODE  VARCHAR(100),
  INTIMATED_BY     VARCHAR(255),
  INTIMATION_SOURCE VARCHAR(100),
  DATE_OF_DEATH    DATETIME,
  CAUSE_OF_DEATH   VARCHAR(255),
  PLACE_OF_DEATH   VARCHAR(255),
  HOSPITAL_NAME    VARCHAR(255),
  CITY             VARCHAR(100),
  STATE            VARCHAR(100),
  COUNTRY          VARCHAR(100),
  REMARKS          TEXT,
  INDEX idx_intim_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Life Assured Detail ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS life_assured_detail (
  ID              INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER    VARCHAR(50),
  LA_NAME         VARCHAR(255),
  LA_DOB          DATETIME,
  LA_GENDER       VARCHAR(10),
  LA_AGE          INT,
  LA_EMAIL        VARCHAR(255),
  LA_MOBILE       VARCHAR(20),
  LA_EDUCATION    VARCHAR(100),
  LA_OCCUPATION   VARCHAR(100),
  LA_OCC_CATEGORY VARCHAR(100),
  LA_ANNUAL_INCOME DECIMAL(15,2),
  LA_PAN          VARCHAR(20),
  LA_AADHAR       VARCHAR(20),
  INDEX idx_la_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Contact Detail ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_detail (
  ID            INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER  VARCHAR(50),
  ADDRESS_LINE1 VARCHAR(255),
  ADDRESS_LINE2 VARCHAR(255),
  CITY          VARCHAR(100),
  STATE         VARCHAR(100),
  PINCODE       VARCHAR(10),
  COUNTRY       VARCHAR(100),
  PHONE         VARCHAR(20),
  MOBILE        VARCHAR(20),
  EMAIL         VARCHAR(255),
  INDEX idx_contact_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Claimant Detail ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claimant_detail (
  ID                INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER      VARCHAR(50),
  CLAIMANT_NAME     VARCHAR(255),
  CLAIMANT_RELATION VARCHAR(100),
  CLAIMANT_DOB      DATETIME,
  CLAIMANT_GENDER   VARCHAR(10),
  CLAIMANT_MOBILE   VARCHAR(20),
  CLAIMANT_EMAIL    VARCHAR(255),
  CLAIMANT_PAN      VARCHAR(20),
  CLAIMANT_AADHAR   VARCHAR(20),
  INDEX idx_claimant_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Payee Detail ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payee_detail (
  ID              INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER    VARCHAR(50),
  PAYEE_NAME      VARCHAR(255),
  PAYEE_RELATION  VARCHAR(100),
  PAYEE_BANK      VARCHAR(255),
  PAYEE_ACCOUNT   VARCHAR(50),
  PAYEE_IFSC      VARCHAR(20),
  PAYEE_PAN       VARCHAR(20),
  PAYEE_AADHAR    VARCHAR(20),
  PAYEE_MOBILE    VARCHAR(20),
  PAYEE_EMAIL     VARCHAR(255),
  PAYEE_PERCENT   DECIMAL(5,2),
  INDEX idx_payee_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Hospital Details ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS hospital_details (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  HOSPITAL_NAME    VARCHAR(255),
  HOSPITAL_ADDRESS TEXT,
  CITY             VARCHAR(100),
  STATE            VARCHAR(100),
  PINCODE          VARCHAR(10),
  PHONE            VARCHAR(20),
  EMAIL            VARCHAR(255),
  REGISTRATION_NO  VARCHAR(50),
  INDEX idx_hosp_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Doctor Details ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doctor_details (
  ID                    INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER          VARCHAR(50),
  DOCTOR_NAME           VARCHAR(255),
  DOCTOR_SPECIALIZATION VARCHAR(100),
  REGISTRATION_NO       VARCHAR(50),
  HOSPITAL_NAME         VARCHAR(255),
  PHONE                 VARCHAR(20),
  INDEX idx_doctor_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Witness Details ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS witness_details (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  WITNESS_NAME     VARCHAR(255),
  WITNESS_RELATION VARCHAR(100),
  WITNESS_MOBILE   VARCHAR(20),
  WITNESS_ADDRESS  TEXT,
  INDEX idx_witness_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Income Details ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS income_details (
  ID             INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER   VARCHAR(50),
  INCOME_SOURCE  VARCHAR(100),
  ANNUAL_INCOME  DECIMAL(15,2),
  PROOF_TYPE     VARCHAR(100),
  REMARKS        TEXT,
  INDEX idx_income_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Proof Details ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS proof_details (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  PROOF_TYPE   VARCHAR(100),
  PROOF_NUMBER VARCHAR(100),
  PROOF_DATE   DATETIME,
  REMARKS      TEXT,
  INDEX idx_proof_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Insurance Proof Details ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS insurance_proof_details (
  ID            INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER  VARCHAR(50),
  INSURER_NAME  VARCHAR(255),
  POLICY_NUMBER VARCHAR(100),
  SUM_ASSURED   DECIMAL(15,2),
  POLICY_TYPE   VARCHAR(100),
  REMARKS       TEXT,
  INDEX idx_ins_proof_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Parallel Policy ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS parallel_policy (
  ID            INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER  VARCHAR(50),
  POLICY_NUMBER VARCHAR(100),
  INSURER_NAME  VARCHAR(255),
  SUM_ASSURED   DECIMAL(15,2),
  POLICY_STATUS VARCHAR(50),
  REMARKS       TEXT,
  INDEX idx_par_pol_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Rider Details Table ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rider_details_table (
  ID                INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER      VARCHAR(50),
  RIDER_CODE        VARCHAR(50),
  RIDER_NAME        VARCHAR(255),
  RIDER_SUM_ASSURED DECIMAL(15,2),
  RIDER_STATUS      VARCHAR(50),
  RIDER_DECISION    VARCHAR(100),
  INDEX idx_rider_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Eagle Screen ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS eagle_screen (
  ID              INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER    VARCHAR(50),
  EAGLE_SCORE     DOUBLE,
  EAGLE_REMARKS   TEXT,
  EAGLE_DECISION  VARCHAR(100),
  EAGLE_DATE      DATETIME,
  INDEX idx_eagle_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Trap Score ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS trap_score (
  TRAP_ID         INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_ID        VARCHAR(255),
  TRAP_SCORE_DATE DATE,
  ASSESSOR_NAME   VARCHAR(255),
  ASSESSOR_ID     VARCHAR(255),
  TRAP_REMARKS    VARCHAR(10000),
  TRAP_SCORE      DOUBLE,
  INDEX idx_trap_claim (CLAIM_ID)
) ENGINE=InnoDB;

-- ─── Cause Event ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cause_event (
  ID                INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER      VARCHAR(50),
  CAUSE_CODE        VARCHAR(50),
  CAUSE_DESCRIPTION VARCHAR(255),
  EVENT_TYPE        VARCHAR(100),
  EVENT_DATE        DATETIME,
  REMARKS           TEXT,
  INDEX idx_cause_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Established Cause ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS established_cause (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  ESTABLISHED_CAUSE VARCHAR(255),
  ESTABLISHED_DATE DATETIME,
  ESTABLISHED_BY   VARCHAR(100),
  REMARKS          TEXT,
  INDEX idx_estcause_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Requirement (header) ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS requirement (
  ID                  INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER        VARCHAR(50),
  REQUIREMENT_STATUS  VARCHAR(50),
  REQUIREMENT_DATE    DATETIME,
  REMARKS             TEXT,
  INDEX idx_req_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Requirement Table (line items) ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS requirement_table (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  REQUIREMENT_NAME VARCHAR(255),
  REQUIREMENT_TYPE VARCHAR(100),
  STATUS           VARCHAR(50),
  REMARKS          TEXT,
  RECEIVED_DATE    DATETIME,
  INDEX idx_reqtbl_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Req Common Details ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS req_common_details (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  REQUIREMENT_NAME VARCHAR(255),
  STATUS           VARCHAR(50),
  REMARKS          TEXT,
  INDEX idx_reqcom_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Req Rider Details ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS req_rider_details (
  ID               INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER     VARCHAR(50),
  RIDER_CODE       VARCHAR(50),
  REQUIREMENT_NAME VARCHAR(255),
  STATUS           VARCHAR(50),
  REMARKS          TEXT,
  INDEX idx_reqrider_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Req Email ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS req_email (
  ID            INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER  VARCHAR(50),
  EMAIL_SUBJECT VARCHAR(255),
  EMAIL_BODY    TEXT,
  SENT_TO       VARCHAR(255),
  SENT_DATE     DATETIME,
  STATUS        VARCHAR(50),
  INDEX idx_reqemail_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Req Letter ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS req_letter (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  LETTER_TYPE  VARCHAR(100),
  LETTER_DATE  DATETIME,
  SENT_TO      VARCHAR(255),
  STATUS       VARCHAR(50),
  REMARKS      TEXT,
  INDEX idx_reqletter_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Decision System ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS decision_system (
  ID              INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER    VARCHAR(50),
  SYSTEM_DECISION VARCHAR(100),
  SYSTEM_REMARKS  TEXT,
  GENERATED_DATE  DATETIME,
  INDEX idx_decsys_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Decision Accessor ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS decision_accessor (
  ID                 INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER       VARCHAR(50),
  DECISION           VARCHAR(100),
  DECISION_REASON    VARCHAR(255),
  DECISION_DATE      DATETIME,
  DECISION_BY        VARCHAR(100),
  REMARKS            TEXT,
  REPUDIATION_REASON VARCHAR(255),
  INDEX idx_decacc_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Decision Verification and Summary ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS decision_verification_and_summary (
  ID                INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER      VARCHAR(50),
  VERIFIER_DECISION VARCHAR(100),
  VERIFIER_REMARKS  TEXT,
  VERIFICATION_DATE DATETIME,
  VERIFIED_BY       VARCHAR(100),
  SUMMARY_REMARKS   TEXT,
  INDEX idx_decver_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Claims Questions ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claims_questions (
  ID            INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER  VARCHAR(50),
  QUESTION_CODE VARCHAR(50),
  QUESTION_TEXT TEXT,
  ANSWER        TEXT,
  REMARKS       TEXT,
  INDEX idx_clmq_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── System Assessor Remark ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS system_assessor_remark (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  REMARK       TEXT,
  REMARK_DATE  DATETIME,
  REMARK_BY    VARCHAR(100),
  REMARK_TYPE  VARCHAR(50),
  INDEX idx_sarremark_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── System Remark ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS system_remark (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  REMARK       TEXT,
  REMARK_DATE  DATETIME,
  REMARK_TYPE  VARCHAR(50),
  INDEX idx_sysrem_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── IIB Enquiry ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS iib_enquiry (
  ID              INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER    VARCHAR(50),
  ENQUIRY_DATE    DATETIME,
  ENQUIRY_STATUS  VARCHAR(50),
  IIB_RESPONSE    TEXT,
  REMARKS         TEXT,
  INDEX idx_iib_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Telecalling ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS telecalling (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  CALL_DATE    DATETIME,
  CALLED_BY    VARCHAR(100),
  CALL_STATUS  VARCHAR(50),
  REMARKS      TEXT,
  INDEX idx_telec_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Case Trigger ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_trigger (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  TRIGGER_TYPE VARCHAR(100),
  TRIGGER_DATE DATETIME,
  TRIGGER_BY   VARCHAR(100),
  REMARKS      TEXT,
  INDEX idx_trig_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Priority Flag ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS priority_flag (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  FLAG_TYPE    VARCHAR(100),
  FLAG_VALUE   VARCHAR(50),
  FLAG_DATE    DATETIME,
  FLAGGED_BY   VARCHAR(100),
  INDEX idx_pflag_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── SMS Script ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sms_script (
  ID           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER VARCHAR(50),
  SMS_TYPE     VARCHAR(100),
  SMS_TEXT     TEXT,
  SMS_DATE     DATETIME,
  SENT_TO      VARCHAR(20),
  STATUS       VARCHAR(50),
  INDEX idx_sms_claim (CLAIM_NUMBER)
) ENGINE=InnoDB;

-- ─── Agent Repudiation History ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS agent_repudiation_history (
  ID                 INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER       VARCHAR(50),
  AGENT_CODE         VARCHAR(50),
  AGENT_NAME         VARCHAR(255),
  REPUDIATION_DATE   DATETIME,
  REPUDIATION_REASON VARCHAR(255),
  REPUDIATION_COUNT  INT,
  REMARKS            TEXT,
  INDEX idx_agentrep_claim  (CLAIM_NUMBER),
  INDEX idx_agentrep_agent  (AGENT_CODE)
) ENGINE=InnoDB;

-- ─── Uploaded Documents ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS uploaded_documents (
  ID            INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CLAIM_NUMBER  VARCHAR(50),
  FILE_NAME     VARCHAR(255),
  DOCUMENT_TYPE VARCHAR(100),
  FOLDER_ID     VARCHAR(100),
  NODE_ID       VARCHAR(100),
  UPLOADED_BY   VARCHAR(100),
  UPLOADED_AT   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_updoc_claim  (CLAIM_NUMBER),
  INDEX idx_updoc_folder (FOLDER_ID)
) ENGINE=InnoDB;

-- ─── Document List (master checklist) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS document_list (
  ID            INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  DOCUMENT_NAME VARCHAR(255) NOT NULL,
  DOCUMENT_TYPE VARCHAR(100),
  CLAIM_TYPE    VARCHAR(100),
  MANDATORY     TINYINT(1)   DEFAULT 0,
  DESCRIPTION   TEXT
) ENGINE=InnoDB;

-- ─── Fraud Prevention: Safe City ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS safe_city (
  ID         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CITY_NAME  VARCHAR(100) NOT NULL UNIQUE,
  STATE      VARCHAR(100),
  FRAUD_FLAG TINYINT(1)   DEFAULT 0,
  INDEX idx_city_fraud (FRAUD_FLAG)
) ENGINE=InnoDB;

-- ─── Fraud Prevention: Safe Pincode ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS safe_pincode (
  ID         INT         NOT NULL AUTO_INCREMENT PRIMARY KEY,
  PINCODE    VARCHAR(10) NOT NULL UNIQUE,
  CITY       VARCHAR(100),
  STATE      VARCHAR(100),
  FRAUD_FLAG TINYINT(1)  DEFAULT 0,
  INDEX idx_pin_fraud (FRAUD_FLAG)
) ENGINE=InnoDB;

-- ─── User Login Audit ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_login_audit (
  ID         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  USERNAME   VARCHAR(100) NOT NULL,
  IP_ADDRESS VARCHAR(45),
  USER_AGENT VARCHAR(512),
  LOGIN_AT   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  LOGOUT_AT  DATETIME,
  INDEX idx_audit_user  (USERNAME),
  INDEX idx_audit_login (LOGIN_AT)
) ENGINE=InnoDB;
