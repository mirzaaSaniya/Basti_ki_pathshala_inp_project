// ------------------------------------------------------------------------
    // 1. MOBILE NAVIGATION DRAWER
    // ------------------------------------------------------------------------
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');

    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen);
    });

    function closeMobileMenu() {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }

    // ------------------------------------------------------------------------
    // 2. ANIMATED IMPACT COUNTERS & PROGRESS BARS (IntersectionObserver)
    // ------------------------------------------------------------------------
    let impactAnimated = false;

    function animateImpactMetrics() {
      if (impactAnimated) return;
      impactAnimated = true;

      const counters = document.querySelectorAll('.metric-value');
      const bars = document.querySelectorAll('.progress-fill');

      counters.forEach((counter) => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        const suffix = counter.getAttribute('data-suffix') || '';
        const duration = 1500;
        const startTime = performance.now();

        function updateCounter(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          const ease = 1 - Math.pow(1 - progress, 3);
          const currentVal = Math.floor(ease * target);
          counter.textContent = currentVal.toLocaleString('en-IN') + suffix;

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            counter.textContent = target.toLocaleString('en-IN') + suffix;
          }
        }
        requestAnimationFrame(updateCounter);
      });

      bars.forEach((bar) => {
        const targetWidth = bar.getAttribute('data-progress');
        bar.style.width = targetWidth;
      });
    }

    const impactObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateImpactMetrics();
          }
        });
      },
      { threshold: 0.25 }
    );

    const impactGridEl = document.getElementById('impactGrid');
    if (impactGridEl) impactObserver.observe(impactGridEl);

    // ------------------------------------------------------------------------
    // 3. SUCCESS STORIES FILTERING
    // ------------------------------------------------------------------------
    const filterButtons = document.querySelectorAll('.filter-btn');
    const storyCards = document.querySelectorAll('.story-card');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        storyCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });

    // ------------------------------------------------------------------------
    // 4. INTERACTIVE DONATION & TRANSPARENCY CALCULATOR
    // ------------------------------------------------------------------------
    const presetBtns = document.querySelectorAll('.preset-btn');
    const amountSlider = document.getElementById('amountSlider');
    const customAmountInput = document.getElementById('customAmountInput');
    const previewAmountDisplay = document.getElementById('previewAmountDisplay');
    const btnAmountText = document.getElementById('btnAmountText');

    const stationeryCount = document.getElementById('stationeryCount');
    const tuitionMonths = document.getElementById('tuitionMonths');
    const nutritionMeals = document.getElementById('nutritionMeals');

    const referralCodeInput = document.getElementById('referralCodeInput');
    const referralFeedback = document.getElementById('referralFeedback');

    let currentDonationAmount = 500;

    function updateCalculatorUI(amount) {
      const safeAmount = Math.max(100, Math.min(100000, Number(amount) || 500));
      currentDonationAmount = safeAmount;

      // Sync inputs
      customAmountInput.value = safeAmount;
      if (safeAmount <= 15000) {
        amountSlider.value = safeAmount;
      } else {
        amountSlider.value = 15000;
      }

      // Highlight matching preset button
      presetBtns.forEach((btn) => {
        const presetVal = parseInt(btn.getAttribute('data-amount'), 10);
        btn.classList.toggle('active', presetVal === safeAmount);
      });

      const formatted = safeAmount.toLocaleString('en-IN');
      previewAmountDisplay.textContent = '₹' + formatted;
      btnAmountText.textContent = formatted;

      // Dynamic Impact Formulas:
      // ₹250 = 1 complete stationery & slate kit
      // ₹500 = 1 month of mentored Pathshala classes
      // ₹50  = 1 nutritious mid-class fruit & milk pack
      const kits = Math.max(1, Math.floor(safeAmount / 250));
      const months = Math.max(1, Math.floor(safeAmount / 500));
      const meals = Math.max(2, Math.floor(safeAmount / 50));

      stationeryCount.textContent = kits;
      tuitionMonths.textContent = months;
      nutritionMeals.textContent = meals;
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.getAttribute('data-amount'), 10);
        updateCalculatorUI(val);
      });
    });

    amountSlider.addEventListener('input', (e) => {
      updateCalculatorUI(e.target.value);
    });

    customAmountInput.addEventListener('input', (e) => {
      updateCalculatorUI(e.target.value);
    });

    // Live Intern Referral Code Recognition
    referralCodeInput.addEventListener('input', (e) => {
      const code = e.target.value.trim().toUpperCase();
      if (!code) {
        referralFeedback.textContent = '';
        return;
      }
      if (code.startsWith('BKP-') && code.length >= 6) {
        referralFeedback.textContent = `✓ Verified Fellow Referral (${code}) — Credited to intern drive target.`;
        referralFeedback.style.color = 'var(--accent-secondary)';
      } else {
        referralFeedback.textContent = 'Tip: Fellow codes usually start with BKP- (e.g., BKP-SHREYA26)';
        referralFeedback.style.color = 'var(--text-muted)';
      }
    });

    // Donation Checkout & Instant Receipt Modal
    let lastReceiptText = '';

    document.getElementById('proceedDonateBtn').addEventListener('click', () => {
      const donorName = document.getElementById('donorName').value.trim();
      const donorEmail = document.getElementById('donorEmail').value.trim();
      const refCode = referralCodeInput.value.trim().toUpperCase() || 'DIRECT-WEB';

      if (!donorName || !donorEmail || !donorEmail.includes('@')) {
        // Inline gentle validation highlight without alert()
        if (!donorName) document.getElementById('donorName').focus();
        else document.getElementById('donorEmail').focus();
        referralFeedback.textContent = 'Please enter your name and a valid email address to generate your 80G receipt.';
        referralFeedback.style.color = 'var(--accent-primary)';
        return;
      }

      const receiptId = 'BKP-' + Math.floor(100000 + Math.random() * 900000);
      const today = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

      const receiptHTML = `
        <div class="receipt-row"><span>Receipt No:</span><strong>${receiptId}</strong></div>
        <div class="receipt-row"><span>Date:</span><strong>${today}</strong></div>
        <div class="receipt-row"><span>Donor Name:</span><strong>${escapeHtml(donorName)}</strong></div>
        <div class="receipt-row"><span>Email:</span><strong>${escapeHtml(donorEmail)}</strong></div>
        <div class="receipt-row"><span>Contribution:</span><strong style="color: var(--accent-primary);">₹${currentDonationAmount.toLocaleString('en-IN')}</strong></div>
        <div class="receipt-row"><span>Intern Referral Tag:</span><strong>${escapeHtml(refCode)}</strong></div>
        <div class="receipt-row"><span>Impact Unlocked:</span><strong>${stationeryCount.textContent} Kits • ${tuitionMonths.textContent} Mo. Tuition</strong></div>
      `;

      document.getElementById('receiptDetails').innerHTML = receiptHTML;

      lastReceiptText =
`BASTI KI PATHSHALA FOUNDATION
Official Provisional 80G Contribution Acknowledgment
--------------------------------------------------
Receipt ID   : ${receiptId}
Date         : ${today}
Donor Name   : ${donorName}
Email        : ${donorEmail}
Amount Paid  : INR ${currentDonationAmount.toLocaleString('en-IN')}
Referral Tag : ${refCode}
Impact       : ${stationeryCount.textContent} Stationery Kits, ${tuitionMonths.textContent} Months Tuition, ${nutritionMeals.textContent} Nutrition Packs
Status       : Verified (Eligible under Section 80G)
--------------------------------------------------
Thank you for empowering grassroots education!`;

      openModal('donationModal');
    });

    function downloadReceiptText() {
      if (!lastReceiptText) return;
      triggerTextDownload('BastiKiPathshala_80G_Receipt.txt', lastReceiptText);
    }

    // ------------------------------------------------------------------------
    // 5. VOLUNTEER & INTERNSHIP PORTAL TABS & APPLICATION MODAL
    // ------------------------------------------------------------------------
    const portalTracks = {
      teaching: {
        bannerTitle: 'Ready to Step Into a Pathshala Classroom?',
        bannerSubtitle: 'Commit just 2 hours a week. Receive structured lesson plans, mentor orientation, and an official Volunteering Certificate.',
        btnText: 'Apply for Teaching Track',
        trackValue: 'Teaching Volunteer',
        steps: [
          {
            num: '1',
            title: 'Choose Your Nearest Cluster',
            desc: 'Select an active Pathshala center near your home or college and pick a convenient weekend or afternoon slot.'
          },
          {
            num: '2',
            title: '30-Minute Mentor Orientation',
            desc: 'Join a brief onboarding call with our academic lead and receive bilingual activity flashcards.'
          },
          {
            num: '3',
            title: 'Teach, Inspire & Certify',
            desc: 'Lead interactive storytelling, math games, and reading circles while earning verified service hours.'
          }
        ]
      },
      internship: {
        bannerTitle: 'Lead a Digital Fundraising & Awareness Campaign',
        bannerSubtitle: 'Ideal for college students. Get a personal referral tag, live donor dashboard credit, and a Letter of Recommendation.',
        btnText: 'Apply for Internship Track',
        trackValue: 'Fundraising & Social Media Intern',
        steps: [
          {
            num: '1',
            title: 'Receive Your Unique Referral ID',
            desc: 'Register online in 60 seconds to unlock your personal BKP intern code and social media media kit.'
          },
          {
            num: '2',
            title: 'Run Micro-Campaigns on Campus',
            desc: 'Share verified student stories with friends, alumni, and family—every donation using your code credits your milestone.'
          },
          {
            num: '3',
            title: 'Graduate With Verified Impact',
            desc: 'Receive an Internship Completion Certificate citing the exact number of children your campaign supported.'
          }
        ]
      }
    };

    function switchPortalTrack(trackKey) {
      const data = portalTracks[trackKey];
      if (!data) return;

      document.getElementById('tabTeaching').classList.toggle('active', trackKey === 'teaching');
      document.getElementById('tabInternship').classList.toggle('active', trackKey === 'internship');

      const stepsHTML = data.steps
        .map(
          (s) => `
          <div class="step-card">
            <div class="step-number">${s.num}</div>
            <h3 style="font-size: 1.12rem; margin-bottom: 0.5rem;">${s.title}</h3>
            <p style="font-size: 0.92rem; color: var(--text-secondary);">${s.desc}</p>
          </div>
        `
        )
        .join('');

      document.getElementById('portalStepsGrid').innerHTML = stepsHTML;
      document.getElementById('bannerTitle').textContent = data.bannerTitle;
      document.getElementById('bannerSubtitle').textContent = data.bannerSubtitle;

      const applyBtn = document.getElementById('bannerApplyBtn');
      applyBtn.textContent = data.btnText;
      applyBtn.onclick = () => openJoinModal(data.trackValue);
    }

    // Initialize default portal track
    switchPortalTrack('teaching');

    function openJoinModal(defaultTrack) {
      document.getElementById('joinFormContainer').style.display = 'block';
      document.getElementById('joinSuccessContainer').style.display = 'none';
      if (defaultTrack) {
        document.getElementById('applicantTrack').value = defaultTrack;
      }
      openModal('joinModal');
    }

    document.getElementById('volunteerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('applicantName').value.trim();
      const track = document.getElementById('applicantTrack').value;
      const firstName = name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '') || 'FELLOW';
      const randomDigits = Math.floor(10 + Math.random() * 89);
      const generatedCode = `BKP-${firstName}${randomDigits}`;

      document.getElementById('joinSuccessMsg').textContent =
        `Thank you, ${name}! Your application for the "${track}" track is confirmed. Share your referral code below whenever friends donate through our calculator:`;
      document.getElementById('generatedRefCode').textContent = generatedCode;

      // Pre-fill the donation calculator referral code for seamless testing
      referralCodeInput.value = generatedCode;
      referralCodeInput.dispatchEvent(new Event('input'));

      document.getElementById('joinFormContainer').style.display = 'none';
      document.getElementById('joinSuccessContainer').style.display = 'block';
    });

    // ------------------------------------------------------------------------
    // 6. VOLUNTEER RESOURCE HUB (Preview & Download)
    // ------------------------------------------------------------------------
    const resourceLibrary = {
      mediaKit: {
        title: 'Fundraising & Social Outreach Playbook (2026)',
        filename: 'BKP_Intern_Media_Kit.txt',
        content:
`BASTI KI PATHSHALA FOUNDATION — INTERN MEDIA KIT
================================================
1. ELEVATOR PITCH:
"Hi! I'm volunteering with Basti Ki Pathshala Foundation to bring open-air classrooms and school kits to underserved children. Even ₹250 sponsors a child's complete stationery kit."

2. HOW YOUR REFERRAL CODE WORKS:
- Share the website link along with your personal code (e.g., BKP-SHREYA26).
- Ask supporters to enter your code in the 'Student Intern Referral Code' box on the Donation Calculator.
- Every contribution is instantly logged with an 80G tax receipt.

3. IMPACT BENCHMARKS:
- ₹250  = 1 Complete Stationery & Slate Kit
- ₹500  = 1 Month of Daily Mentored Classes
- ₹1,500 = 1 Term of Tuition + Nutrition Support for a Child`
      },
      flnKit: {
        title: 'Foundational Literacy & Numeracy (FLN) Kit',
        filename: 'BKP_Educator_FLN_Guide.txt',
        content:
`BASTI KI PATHSHALA — WEEKEND EDUCATOR LESSON GUIDE
====================================================
SESSION STRUCTURE (120 MINUTES):
- 00–15 mins: Warm-up Circle, Attendance & Hygiene Check-in
- 15–50 mins: Bilingual Storytelling & Phonics Flashcards (Hindi + English)
- 50–85 mins: Hands-on Numeracy (Pebble Counting, Place Value & Mental Math)
- 85–110 mins: Creative Drawing / Civic Habits / Quiz
- 110–120 mins: Nutrition Distribution & Recap

CORE RULE:
Zero rote fear—encourage questions, peer-buddy pairing, and positive reinforcement.`
      },
      driveKit: {
        title: 'Weekend Book & Stationery Drive Checklist',
        filename: 'BKP_Community_Drive_SOP.txt',
        content:
`BASTI KI PATHSHALA — BOOK & STATIONERY DRIVE SOP
==================================================
STEP 1: PERMISSION & SPOT SELECTION
- Request a 6x4 ft table near your college canteen or society clubhouse for Saturday/Sunday (10 AM – 2 PM).

STEP 2: ACCEPTED ITEMS
- Primary school storybooks (Hindi & English), unused notebooks, pencils, crayons, geometry boxes, and school bags in good condition.

STEP 3: CATALOGING & HANDOVER
- Count and box items by category, attach your Volunteer ID sheet, and coordinate pickup with your Cluster Lead.`
      }
    };

    let currentPreviewResourceKey = 'mediaKit';

    function previewResource(key) {
      const item = resourceLibrary[key];
      if (!item) return;
      currentPreviewResourceKey = key;
      document.getElementById('resourceModalTitle').textContent = item.title;
      document.getElementById('resourceModalContent').textContent = item.content;
      document.getElementById('modalDownloadResourceBtn').onclick = () => downloadResource(key);
      openModal('resourceModal');
    }

    function downloadResource(key) {
      const item = resourceLibrary[key];
      if (!item) return;
      triggerTextDownload(item.filename, item.content);
    }

    // ------------------------------------------------------------------------
    // 7. SHARED MODAL & UTILITY HELPERS
    // ------------------------------------------------------------------------
    function openModal(modalId) {
      const el = document.getElementById(modalId);
      if (el) el.classList.add('open');
    }

    function closeModal(modalId) {
      const el = document.getElementById(modalId);
      if (el) el.classList.remove('open');
    }

    // Close modal on backdrop click or Escape key
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('open');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
      }
    });

    function triggerTextDownload(filename, textContent) {
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }
