/**
 * MAMOONA — Self-Service Return / Exchange Request Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  initReturnForm();
  initImageUpload();
  initLookupTracker();
});

let selectedFile = null;
let isSubmitting = false;

function initImageUpload() {
  const dropArea = document.getElementById('image-drop-area');
  const fileInput = document.getElementById('return-image-input');
  const previewContainer = document.getElementById('image-preview-container');
  const previewImg = document.getElementById('image-preview-elem');
  const previewName = document.getElementById('image-preview-name');
  const previewSize = document.getElementById('image-preview-size');
  const removeBtn = document.getElementById('remove-image-btn');
  const errorMsg = document.getElementById('image-error-msg');

  if (!dropArea || !fileInput) return;

  dropArea.addEventListener('click', () => fileInput.click());

  dropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropArea.style.borderColor = 'var(--color-gold)';
    dropArea.style.background = 'var(--color-gold-light)';
  });

  dropArea.addEventListener('dragleave', () => {
    dropArea.style.borderColor = 'var(--color-border)';
    dropArea.style.background = 'var(--color-bg-secondary)';
  });

  dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    dropArea.style.borderColor = 'var(--color-border)';
    dropArea.style.background = 'var(--color-bg-secondary)';
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleFileSelection(fileInput.files[0]);
    }
  });

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      selectedFile = null;
      fileInput.value = '';
      if (previewContainer) previewContainer.style.display = 'none';
      if (dropArea) dropArea.style.display = 'block';
      if (errorMsg) errorMsg.style.display = 'none';
    });
  }

  function handleFileSelection(file) {
    if (errorMsg) errorMsg.style.display = 'none';

    // Validate type (JPG, PNG, WebP)
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      if (errorMsg) {
        errorMsg.innerText = 'Invalid file format. Please upload a JPG, PNG, or WebP image.';
        errorMsg.style.display = 'block';
      }
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      if (errorMsg) {
        errorMsg.innerText = 'File size exceeds 5MB limit. Please upload an image under 5MB.';
        errorMsg.style.display = 'block';
      }
      return;
    }

    selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
      if (previewImg) previewImg.src = e.target.result;
      if (previewName) previewName.innerText = file.name;
      if (previewSize) previewSize.innerText = (file.size / (1024 * 1024)).toFixed(2) + ' MB';

      if (dropArea) dropArea.style.display = 'none';
      if (previewContainer) previewContainer.style.display = 'flex';
    };
    reader.readAsDataURL(file);
  }
}

function initReturnForm() {
  const form = document.getElementById('return-exchange-form');
  const alertBox = document.getElementById('return-alert-box');
  const submitBtn = document.getElementById('return-submit-btn');
  const btnText = document.getElementById('btn-text');
  const btnSpinner = document.getElementById('btn-spinner');

  if (!form) return;

  // Auto-fill order ID if present in query parameter
  const urlParams = new URLSearchParams(window.location.search);
  const orderParam = urlParams.get('orderId') || urlParams.get('order_id');
  if (orderParam) {
    const orderInput = document.getElementById('return-order-id');
    if (orderInput) orderInput.value = orderParam;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const customerName = document.getElementById('return-customer-name')?.value.trim();
    const contactInfo = document.getElementById('return-contact-info')?.value.trim();
    const orderId = document.getElementById('return-order-id')?.value.trim();
    const purchaseDate = document.getElementById('return-purchase-date')?.value;
    const reason = document.getElementById('return-reason')?.value;
    const preferredAction = document.getElementById('return-preferred-action')?.value;
    const comments = document.getElementById('return-comments')?.value.trim() || '';

    // Field validation
    let isValid = true;
    const fields = [
      { id: 'return-customer-name', val: customerName },
      { id: 'return-contact-info', val: contactInfo },
      { id: 'return-order-id', val: orderId },
      { id: 'return-purchase-date', val: purchaseDate },
      { id: 'return-reason', val: reason },
      { id: 'return-preferred-action', val: preferredAction }
    ];

    fields.forEach(f => {
      const el = document.getElementById(f.id);
      if (!f.val) {
        if (el) el.classList.add('is-invalid');
        isValid = false;
      } else {
        if (el) el.classList.remove('is-invalid');
      }
    });

    if (!isValid) {
      showAlert('Please complete all required fields before submitting.', 'danger');
      return;
    }

    // Prevent duplicate submissions
    isSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;
    if (btnSpinner) btnSpinner.style.display = 'inline-block';
    if (btnText) btnText.innerHTML = 'Submitting Request to Atelier Server...';

    // Prepare multipart FormData
    const formData = new FormData();
    formData.append('customerName', customerName);
    formData.append('contactInfo', contactInfo);
    formData.append('orderId', orderId);
    formData.append('purchaseDate', purchaseDate);
    formData.append('reason', reason);
    formData.append('preferredAction', preferredAction);
    formData.append('comments', comments);
    if (selectedFile) {
      formData.append('proofImage', selectedFile);
    }

    try {
      const res = await VT_API.submitReturnRequest(formData);

      if (res && res.success) {
        const refId = res.referenceId || res.id || 'VT-RET';
        
        // Show exact required success notification
        showAlert(`
          <div style="display:flex; align-items:flex-start; gap:16px;">
            <i class="bi bi-check-circle-fill" style="font-size:28px; color:var(--color-gold); line-height:1;"></i>
            <div>
              <h4 style="font-family:var(--font-serif); font-size:18px; margin:0 0 6px; color:#1b5e20;">Your return/exchange request has been submitted successfully.</h4>
              <p style="margin:0 0 10px; font-size:13.5px; line-height:1.6; color:#2e7d32;">
                Our team will review your request and contact you shortly.
              </p>
              <div style="background:rgba(255,255,255,0.85); padding:8px 14px; border-radius:2px; display:inline-block; font-size:12.5px; border:1px solid rgba(46,125,50,0.3);">
                <strong>Reference ID:</strong> <span style="font-family:monospace; color:var(--color-gold); font-weight:700;">${refId}</span> | <strong>Order:</strong> ${orderId}
              </div>
            </div>
          </div>
        `, 'success');

        form.reset();
        const removeBtn = document.getElementById('remove-image-btn');
        if (removeBtn) removeBtn.click();
        
        if (alertBox) alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        showAlert(res.message || 'Submission failed. Please verify your order details and try again.', 'danger');
      }
    } catch (err) {
      showAlert('Unable to connect to the atelier server. Please verify your network connection.', 'danger');
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (btnSpinner) btnSpinner.style.display = 'none';
      if (btnText) btnText.innerHTML = '<i class="bi bi-arrow-left-right me-2"></i> Submit Return / Exchange Request';
    }
  });

  function showAlert(msg, type = 'success') {
    if (!alertBox) return;
    alertBox.style.display = 'block';
    alertBox.className = type === 'success' 
      ? 'alert alert-success border-0 shadow-sm' 
      : 'alert alert-danger border-0 shadow-sm';
    alertBox.style.background = type === 'success' ? '#f1f8e9' : '#ffebee';
    alertBox.style.color = type === 'success' ? '#1b5e20' : '#b71c1c';
    alertBox.style.borderLeft = `4px solid ${type === 'success' ? '#2e7d32' : '#c62828'}`;
    alertBox.innerHTML = msg;
  }
}

function initLookupTracker() {
  const lookupBtn = document.getElementById('lookup-btn');
  const lookupInput = document.getElementById('lookup-order-id');
  const resultsBox = document.getElementById('lookup-results-box');

  if (!lookupBtn || !lookupInput || !resultsBox) return;

  lookupBtn.addEventListener('click', async () => {
    const query = lookupInput.value.trim();
    if (!query) {
      resultsBox.innerHTML = '<span style="color:var(--color-danger);">Please enter an Order ID or Reference ID.</span>';
      return;
    }

    resultsBox.innerHTML = '<div class="spinner-border spinner-border-sm text-warning" role="status"></div> Checking atelier records...';

    const requests = await VT_API.getReturnRequests(query);
    if (!requests || requests.length === 0) {
      resultsBox.innerHTML = `
        <div style="background:var(--color-bg-secondary); padding:12px; border-radius:2px; border:1px solid var(--color-border); margin-top:8px;">
          <i class="bi bi-info-circle text-muted me-1"></i> No active return or exchange request found for "<strong>${query}</strong>".
        </div>
      `;
      return;
    }

    resultsBox.innerHTML = requests.map(r => `
      <div style="background:var(--color-bg-secondary); padding:14px; border-radius:2px; border:1px solid var(--color-border); margin-top:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span style="font-family:monospace; font-weight:700; font-size:12px; color:var(--color-gold);">${r.reference_id || r.referenceId || r.id || 'VT-RET'}</span>
          <span class="badge" style="background:${r.status === 'Approved' ? '#2e7d32' : (r.status === 'Resolved' ? '#1565c0' : '#c5993a')}; color:#fff; font-size:10px; text-transform:uppercase;">${r.status || 'Under Review'}</span>
        </div>
        <div style="font-size:12px; color:var(--color-text-main);"><strong>Action:</strong> ${r.preferred_action || r.preferredAction || 'Exchange'}</div>
        <div style="font-size:12px; color:var(--color-text-muted);"><strong>Reason:</strong> ${r.reason}</div>
        ${r.proof_image || r.proofImage ? `<div style="font-size:11px; margin-top:4px;"><a href="${r.proof_image || r.proofImage}" target="_blank" style="color:var(--color-gold); text-decoration:underline;"><i class="bi bi-image me-1"></i> View Uploaded Proof</a></div>` : ''}
        <div style="font-size:11px; color:var(--color-text-light); margin-top:4px;">Submitted: ${new Date(r.created_at || r.createdAt || Date.now()).toLocaleDateString()}</div>
      </div>
    `).join('');
  });
}
