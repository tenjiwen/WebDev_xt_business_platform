const textarea = document.getElementById('description');
const charRemaining = document.getElementById('charRemaining');
const maxChars = 250;

textarea.addEventListener('input', () => {
  const remaining = maxChars - textarea.value.length;
  charRemaining.textContent = remaining;
});

const form = document.querySelector('form');
const allInputs = form.querySelectorAll('input, select, textarea');

allInputs.forEach((field) => {
  // Check when clicking away from the field
  field.addEventListener('blur', () => {
    if (!field.checkValidity()) {
      field.classList.add('field-error');
      field.classList.remove('field-valid');
    } else if (field.hasAttribute('required') && field.value.trim() !== '') {
      field.classList.remove('field-error');
      field.classList.add('field-valid');
    }
  });

  // Update immediately while typing or selecting
  field.addEventListener('input', () => {
    if (field.checkValidity()) {
      field.classList.remove('field-error');
      if (field.hasAttribute('required') && field.value.trim() !== '') {
        field.classList.add('field-valid');
      }
    } else {
      field.classList.remove('field-valid');
    }
  });
});

const phoneInput = document.getElementById('phone');
const whatsappInput = document.getElementById('whatsapp');
const sameAsPhoneCheckbox = document.getElementById('sameAsPhone');

if (phoneInput && whatsappInput && sameAsPhoneCheckbox) {
  // When the user ticks or unticks "Same as Phone"
  sameAsPhoneCheckbox.addEventListener('change', () => {
    if (sameAsPhoneCheckbox.checked) {
      whatsappInput.value = phoneInput.value;
    } else {
      whatsappInput.value = '';
    }
    // Triggers your existing 'input' listener so green/red border updates automatically
    whatsappInput.dispatchEvent(new Event('input'));
  });

  // If the box stays ticked and the user edits the Phone field, keep WhatsApp in sync
  phoneInput.addEventListener('input', () => {
    if (sameAsPhoneCheckbox.checked) {
      whatsappInput.value = phoneInput.value;
      whatsappInput.dispatchEvent(new Event('input'));
    }
  });
}

// Helper: Format valid SA numbers into clean +27 format
function formatSAWhatsApp(rawInput) {
  if (!rawInput) return '';
  const cleaned = rawInput.replace(/[\s\-()]/g, '');
  const match = cleaned.match(/^(?:\+27|27|0)([6-8][0-9]{8})$/);
  return match ? `+27${match[1]}` : null;
}

// Helper: Safely read an input value by ID
function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

const previewBox = document.getElementById('previewBox');
const previewContent = document.getElementById('previewContent');
const confirmBtn = document.getElementById('confirmBtn');
const cancelBtn = document.getElementById('cancelBtn');
const successBanner = document.getElementById('successBanner');
const successDetails = document.getElementById('successDetails');

// Handle "Prepare application preview" click
form.addEventListener('submit', (e) => {
  e.preventDefault();
  form.classList.add('was-validated');
  successBanner.style.display = 'none';

  // Highlight any skipped mandatory fields in red
  allInputs.forEach((field) => {
    if (!field.checkValidity()) {
      field.classList.add('field-error');
    }
  });

  if (!form.checkValidity()) {
    const firstInvalid = form.querySelector(':invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  // Format WhatsApp (and Phone if provided) into clean +27 format
  const formattedWhatsApp = formatSAWhatsApp(getFieldValue('whatsapp'));
  const rawPhone = getFieldValue('phone');
  const formattedPhone = rawPhone ? (formatSAWhatsApp(rawPhone) || rawPhone) : 'Not provided';

  const summaryItems = [
    { label: 'Business Name', value: getFieldValue('businessName') },
    { label: 'Contact Person', value: getFieldValue('ownerName') },
    { label: 'Category', value: getFieldValue('businessCategory') },
    { label: 'Phone (Calls)', value: formattedPhone },
    { label: 'WhatsApp', value: formattedWhatsApp },
    { label: 'Town/Area', value: getFieldValue('area') },
    { label: 'Email', value: getFieldValue('email') || 'Not provided' },
    { label: 'Website/Social Link', value: getFieldValue('website') || 'Not provided' },
    { label: 'Business Description', value: getFieldValue('description') }
  ];

  // Build preview rows safely
  previewContent.innerHTML = '';
  summaryItems.forEach((item) => {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = `${item.label}: `;
    p.appendChild(strong);
    p.appendChild(document.createTextNode(item.value));
    previewContent.appendChild(p);
  });

  previewBox.style.display = 'block';
  previewBox.scrollIntoView({ behavior: 'smooth' });
});

// Initialize Supabase client from config.js
const supabaseClient = window.supabase.createClient(
  window.XT_CONFIG.supabaseUrl,
  window.XT_CONFIG.supabaseAnonKey
);

// Handle "Confirm & Submit" click
if (confirmBtn) {
  confirmBtn.addEventListener('click', async () => {
    const formattedWhatsApp = formatSAWhatsApp(getFieldValue('whatsapp'));
    const rawPhone = getFieldValue('phone');
    const formattedPhone = rawPhone ? (formatSAWhatsApp(rawPhone) || rawPhone) : null;

    // Exact column names matching your Supabase table
    const applicationRecord = {
      business_name: getFieldValue('businessName'),
      owner_name: getFieldValue('ownerName'),
      business_category: getFieldValue('businessCategory'),
      phone: formattedPhone,
      whatsapp: formattedWhatsApp,
      area: getFieldValue('area'),
      email: getFieldValue('email') || null,
      website: getFieldValue('website') || null,
      description: getFieldValue('description')
    };

    // Disable button while saving to prevent double-submissions
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Saving application...';

    const { error } = await supabaseClient
      .from('business_applications')
      .insert([applicationRecord]);

    confirmBtn.disabled = false;
    confirmBtn.textContent = '✓ Confirm & Submit';

    if (error) {
      alert('Could not save application: ' + error.message);
      return;
    }

    // Build WhatsApp link using XT_CONFIG
    const adminWhatsAppDigits = window.XT_CONFIG.phone.replace(/\D/g, '');
    const summaryText =
      `New Business Registration:\n` +
      `• Business: ${applicationRecord.business_name}\n` +
      `• Contact: ${applicationRecord.owner_name}\n` +
      `• Category: ${applicationRecord.business_category}\n` +
      `• Area: ${applicationRecord.area}\n` +
      `• WhatsApp: ${applicationRecord.whatsapp}`;

    const waUrl = new URL('https://wa.me');
    waUrl.pathname = '/' + adminWhatsAppDigits;
    waUrl.searchParams.set('text', summaryText);

    // Accurate confirmation message reflecting automatic email + optional WhatsApp copy
    previewBox.style.display = 'none';
    const methodMessage = applicationRecord.email
      ? `An email alert has been dispatched automatically, and your WhatsApp copy (${applicationRecord.whatsapp}) is ready below.`
      : `Your application alert has been dispatched automatically, and your WhatsApp copy (${applicationRecord.whatsapp}) is ready below.`;

    successDetails.innerHTML = `
      <p>Congratulations, <strong>${applicationRecord.business_name}</strong>! Your registration is locked in.</p>
      <p style="font-size: 0.88rem; margin-top: 6px; color: #cbd5e1;">${methodMessage}</p>
      <div style="margin-top: 16px;">  
        <a id="waCopyBtn" href="${waUrl.toString()}" target="_blank" rel="noopener" style="display: inline-block; background: linear-gradient(135deg, #D4A017, #F2C75C); color: #080808; padding: 11px 22px; border-radius: 999px; text-decoration: none; font-weight: 700; box-shadow: 0 4px 14px rgba(37, 211, 102, 0.35);">
        Send Copy via WhatsApp
        </a>
      </div>
    `;

    successBanner.style.display = 'block';

    // Hide the banner as soon as the user clicks "Send Copy via WhatsApp"
    const waCopyBtn = document.getElementById('waCopyBtn');
    if (waCopyBtn) {
      waCopyBtn.addEventListener('click', () => {
        setTimeout(() => {
          successBanner.style.display = 'none';
        }, 300);
      });
    }

    const modalBox = document.querySelector('#registerModal .modal-box');
    if (modalBox) modalBox.scrollTo({ top: modalBox.scrollHeight, behavior: 'smooth' });

    // Reset the form cleanly
    form.reset();
    form.classList.remove('was-validated');
    allInputs.forEach((f) => f.classList.remove('field-valid', 'field-error'));
    const counter = document.getElementById('charRemaining');
    if (counter) counter.textContent = '250';
  });
}


// Handle "Cancel & Clear" click
if (cancelBtn) {
  cancelBtn.addEventListener('click', () => {
    form.reset();
    form.classList.remove('was-validated');
    allInputs.forEach((f) => f.classList.remove('field-valid', 'field-error'));
    const counter = document.getElementById('charRemaining');
    if (counter) counter.textContent = '250';

    previewBox.style.display = 'none';

    // Scroll the pop-up modal box smoothly back to the top of the form
    const modalBox = document.querySelector('#registerModal .modal-box');
    const modalOverlay = document.getElementById('registerModal');
    if (modalBox) modalBox.scrollTo({ top: 0, behavior: 'smooth' });
    if (modalOverlay) modalOverlay.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Load approved businesses from Supabase and display them in the directory grid 
async function loadApprovedBusinesses() {
  const grid = document.getElementById('directoryGrid'); // Match your card container's ID
  if (!grid || !supabaseClient) return;

  const { data: businesses, error } = await supabaseClient
    .from('business_applications')
    .select('business_name, business_category, area, description, whatsapp, website')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  if (error || !businesses || businesses.length === 0) return;

  grid.innerHTML = ''; // Clear placeholder cards once live approved ones exist
  businesses.forEach((biz) => {
    const card = document.createElement('div');
    card.className = 'business-card'; // Match your existing card CSS class
    const waDigits = biz.whatsapp.replace(/\D/g, '');

    card.innerHTML = `
      <span class="badge">${biz.business_category}</span>
      <h3>${biz.business_name}</h3>
      <p class="area">📍 ${biz.area}</p>
      <p class="desc">${biz.description}</p>
      <a href="https://wa.me/${waDigits}" target="_blank" rel="noopener" class="btn-wa">Chat on WhatsApp</a>
    `;
    grid.appendChild(card);
  });
} 

// Run automatically when the page loads
document.addEventListener('DOMContentLoaded', loadApprovedBusinesses); 

