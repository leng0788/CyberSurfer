/**
 * infographics.js
 * Generates clean, custom cyberpunk-styled inline SVG educational diagrams
 * and infographics for all 25 learning cards.
 */

export function renderInfographicSVG(key) {
  const wrap = (inner) => `
    <svg viewBox="0 0 420 150" class="card-infographic-svg" role="img" aria-label="Cybersecurity educational diagram">
      <defs>
        <linearGradient id="cyberGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#00e5ff"/>
          <stop offset="100%" stop-color="#7c4dff"/>
        </linearGradient>
        <linearGradient id="warnGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ff2a5f"/>
          <stop offset="100%" stop-color="#ff9100"/>
        </linearGradient>
        <linearGradient id="okGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#00e676"/>
          <stop offset="100%" stop-color="#00e5ff"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="416" height="146" rx="12" fill="#081329" stroke="rgba(0,229,255,0.28)" stroke-width="1.5"/>
      ${inner}
    </svg>
  `;

  switch (key) {
    case 'password_entropy':
      return wrap(`
        <text x="20" y="28" fill="#94a3b8" font-size="11" font-family="Orbitron, sans-serif">BRUTE-FORCE CRACKING RESISTANCE</text>
        <text x="20" y="56" fill="#ff5277" font-size="11" font-family="monospace">P@ssw0rd (8 chars)</text>
        <rect x="175" y="45" width="45" height="14" rx="4" fill="url(#warnGrad)"/>
        <text x="228" y="56" fill="#ff8a80" font-size="10">Minutes</text>
        <text x="20" y="88" fill="#ffd54f" font-size="11" font-family="monospace">Summer2026! (11)</text>
        <rect x="175" y="77" width="95" height="14" rx="4" fill="#ffb300"/>
        <text x="278" y="88" fill="#ffe082" font-size="10">Days</text>
        <text x="20" y="120" fill="#00e676" font-size="11" font-family="monospace">cobalt-orbit-7#fox</text>
        <rect x="175" y="109" width="185" height="14" rx="4" fill="url(#okGrad)"/>
        <text x="366" y="120" fill="#69f0ae" font-size="10">Centuries</text>
      `);

    case 'credential_stuffing':
      return wrap(`
        <text x="20" y="26" fill="#94a3b8" font-size="11" font-family="Orbitron, sans-serif">CREDENTIAL STUFFING CHAIN REACTION</text>
        <rect x="20" y="46" width="98" height="58" rx="8" fill="#2a0f1c" stroke="#ff2a5f"/>
        <text x="69" y="70" text-anchor="middle" fill="#ff6b8b" font-size="11" font-weight="bold">Breached Site</text>
        <text x="69" y="88" text-anchor="middle" fill="#cbd5e1" font-size="9">Leaked Login</text>
        <path d="M124 75 L164 75" stroke="#ff9100" stroke-width="2.5" marker-end="url(#arrow)"/>
        <rect x="168" y="46" width="84" height="58" rx="8" fill="#171d36" stroke="#ff9100"/>
        <text x="210" y="71" text-anchor="middle" fill="#ffb74d" font-size="11" font-weight="bold">Bot Script</text>
        <text x="210" y="88" text-anchor="middle" fill="#cbd5e1" font-size="9">Auto-Tests</text>
        <line x1="252" y1="62" x2="294" y2="48" stroke="#ff2a5f" stroke-width="2"/>
        <line x1="252" y1="75" x2="294" y2="75" stroke="#ff2a5f" stroke-width="2"/>
        <line x1="252" y1="88" x2="294" y2="104" stroke="#00e676" stroke-width="2"/>
        <rect x="298" y="36" width="102" height="24" rx="5" fill="#2b1220" stroke="#ff2a5f"/>
        <text x="349" y="52" text-anchor="middle" fill="#ff8a80" font-size="10">Email (Reused!)</text>
        <rect x="298" y="64" width="102" height="24" rx="5" fill="#2b1220" stroke="#ff2a5f"/>
        <text x="349" y="80" text-anchor="middle" fill="#ff8a80" font-size="10">Bank (Reused!)</text>
        <rect x="298" y="92" width="102" height="24" rx="5" fill="#0c2b24" stroke="#00e676"/>
        <text x="349" y="108" text-anchor="middle" fill="#69f0ae" font-size="10">Unique + MFA OK</text>
      `);

    case 'mfa_flow':
      return wrap(`
        <text x="20" y="26" fill="#94a3b8" font-size="11" font-family="Orbitron, sans-serif">MULTI-FACTOR AUTHENTICATION GATE</text>
        <rect x="20" y="48" width="108" height="66" rx="8" fill="#102344" stroke="#00e5ff"/>
        <text x="74" y="72" text-anchor="middle" fill="#00e5ff" font-size="11" font-weight="bold">Factor 1</text>
        <text x="74" y="90" text-anchor="middle" fill="#e2e8f0" font-size="10">Something You</text>
        <text x="74" y="103" text-anchor="middle" fill="#94a3b8" font-size="9">KNOW (Password)</text>
        <text x="144" y="86" text-anchor="middle" fill="#00e5ff" font-size="20" font-weight="bold">+</text>
        <rect x="160" y="48" width="114" height="66" rx="8" fill="#1b1540" stroke="#a855f7"/>
        <text x="217" y="72" text-anchor="middle" fill="#c084fc" font-size="11" font-weight="bold">Factor 2</text>
        <text x="217" y="90" text-anchor="middle" fill="#e2e8f0" font-size="10">Something You</text>
        <text x="217" y="103" text-anchor="middle" fill="#94a3b8" font-size="9">HAVE (FIDO2 / App)</text>
        <text x="290" y="86" text-anchor="middle" fill="#00e676" font-size="18" font-weight="bold">=&gt;</text>
        <rect x="308" y="54" width="94" height="54" rx="27" fill="#092d26" stroke="#00e676" stroke-width="2"/>
        <text x="355" y="79" text-anchor="middle" fill="#00e676" font-size="11" font-weight="bold">VERIFIED</text>
        <text x="355" y="95" text-anchor="middle" fill="#a7f3d0" font-size="9">99.9% Safer</text>
      `);

    case 'password_manager':
    case 'hashing_salt':
      return wrap(`
        <text x="20" y="26" fill="#94a3b8" font-size="11" font-family="Orbitron, sans-serif">${key === 'hashing_salt' ? 'SALTED MEMORY-HARD HASHING (ARGON2ID)' : 'ZERO-KNOWLEDGE PASSWORD VAULT'}</text>
        <rect x="20" y="52" width="102" height="54" rx="8" fill="#102344" stroke="#00e5ff"/>
        <text x="71" y="76" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="bold">${key === 'hashing_salt' ? 'Password + Salt' : 'Master Key'}</text>
        <text x="71" y="93" text-anchor="middle" fill="#7dd3fc" font-size="9">${key === 'hashing_salt' ? 'Random per user' : '+ MFA Unlock'}</text>
        <line x1="124" y1="79" x2="160" y2="79" stroke="#00e5ff" stroke-width="2.5"/>
        <polygon points="186,44 236,44 256,79 236,114 186,114 166,79" fill="#181b3a" stroke="#7c4dff" stroke-width="2"/>
        <text x="211" y="76" text-anchor="middle" fill="#c084fc" font-size="11" font-weight="bold">${key === 'hashing_salt' ? 'Argon2id' : 'AES-256'}</text>
        <text x="211" y="92" text-anchor="middle" fill="#cbd5e1" font-size="9">${key === 'hashing_salt' ? 'One-Way' : 'Encrypted'}</text>
        <line x1="258" y1="79" x2="294" y2="79" stroke="#00e676" stroke-width="2.5"/>
        <rect x="298" y="52" width="104" height="54" rx="8" fill="#092d26" stroke="#00e676"/>
        <text x="350" y="76" text-anchor="middle" fill="#69f0ae" font-size="11" font-weight="bold">${key === 'hashing_salt' ? 'Unique Hash' : 'Domain Check'}</text>
        <text x="350" y="93" text-anchor="middle" fill="#cbd5e1" font-size="9">${key === 'hashing_salt' ? 'Blocks Rainbow' : 'Blocks Phishing'}</text>
      `);

    case 'virus_vs_worm':
    case 'trojan_horse':
    case 'ransomware_321':
    case 'spyware_radar':
    case 'patch_edr':
      return wrap(`
        <text x="20" y="26" fill="#ff8a80" font-size="11" font-family="Orbitron, sans-serif">ENDPOINT &amp; MALWARE DEFENSE MATRIX</text>
        <rect x="20" y="45" width="118" height="82" rx="8" fill="#260c18" stroke="#ff2a5f"/>
        <text x="79" y="66" text-anchor="middle" fill="#ff5277" font-size="11" font-weight="bold">THREAT VECTOR</text>
        <text x="79" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9.5">${key === 'virus_vs_worm' ? 'Worm: Auto-Network' : key === 'trojan_horse' ? 'Disguised Installer' : key === 'ransomware_321' ? 'File Encryption' : key === 'spyware_radar' ? 'Stealth Keylogger' : 'Zero-Day Payload'}</text>
        <text x="79" y="102" text-anchor="middle" fill="#fca5a5" font-size="9">High Impact Risk</text>
        <line x1="142" y1="86" x2="176" y2="86" stroke="#ff9100" stroke-width="2.5"/>
        <rect x="180" y="45" width="104" height="82" rx="8" fill="#141e38" stroke="#00e5ff"/>
        <text x="232" y="68" text-anchor="middle" fill="#00e5ff" font-size="11" font-weight="bold">CONTROLS</text>
        <text x="232" y="86" text-anchor="middle" fill="#e2e8f0" font-size="9.5">${key === 'ransomware_321' ? '3-2-1 Backups' : 'Patch + EDR'}</text>
        <text x="232" y="104" text-anchor="middle" fill="#7dd3fc" font-size="9">Least Privilege</text>
        <line x1="288" y1="86" x2="318" y2="86" stroke="#00e676" stroke-width="2.5"/>
        <circle cx="360" cy="86" r="36" fill="#082b24" stroke="#00e676" stroke-width="2"/>
        <text x="360" y="83" text-anchor="middle" fill="#00e676" font-size="11" font-weight="bold">HOST</text>
        <text x="360" y="99" text-anchor="middle" fill="#a7f3d0" font-size="10">SAFE</text>
      `);

    case 'phishing_anatomy':
    case 'url_anatomy':
    case 'social_triggers':
    case 'multi_channel_phish':
    case 'phish_response':
      return wrap(`
        <text x="20" y="25" fill="#e879f9" font-size="11" font-family="Orbitron, sans-serif">URL &amp; PHISHING INSPECTION CHECKLIST</text>
        <rect x="20" y="42" width="380" height="34" rx="6" fill="#15102b" stroke="#a855f7"/>
        <text x="32" y="63" fill="#94a3b8" font-size="11" font-family="monospace">https://</text>
        <text x="86" y="63" fill="#ffd54f" font-size="11" font-family="monospace">login.campus.edu.</text>
        <text x="200" y="63" fill="#ff3d71" font-size="12" font-weight="bold" font-family="monospace">evil-verify.co</text>
        <text x="304" y="63" fill="#94a3b8" font-size="11" font-family="monospace">/auth</text>
        <line x1="140" y1="78" x2="120" y2="104" stroke="#ffd54f" stroke-width="1.5"/>
        <text x="32" y="120" fill="#ffd54f" font-size="10">Decoy Subdomain</text>
        <line x1="252" y1="78" x2="252" y2="104" stroke="#ff3d71" stroke-width="2"/>
        <text x="182" y="120" fill="#ff5277" font-size="10.5" font-weight="bold">TRUE DOMAIN (Phishing!)</text>
        <text x="20" y="139" fill="#69f0ae" font-size="10">Rule: Verify right-to-left before first '/' &amp; report via official IT channel.</text>
      `);

    case 'firewall_rules':
    case 'encryption_keys':
    case 'vpn_tunnel':
    case 'rogue_wifi':
    case 'zero_trust':
      return wrap(`
        <text x="20" y="26" fill="#00e676" font-size="11" font-family="Orbitron, sans-serif">ENCRYPTED TUNNEL &amp; FIREWALL ARCHITECTURE</text>
        <rect x="20" y="52" width="84" height="56" rx="8" fill="#0f2537" stroke="#00e5ff"/>
        <text x="62" y="77" text-anchor="middle" fill="#00e5ff" font-size="11" font-weight="bold">Agent</text>
        <text x="62" y="93" text-anchor="middle" fill="#cbd5e1" font-size="9">TLS / VPN</text>
        <rect x="116" y="62" width="128" height="36" rx="18" fill="rgba(0,230,118,0.14)" stroke="#00e676" stroke-dasharray="5 3"/>
        <text x="180" y="84" text-anchor="middle" fill="#69f0ae" font-size="10" font-weight="bold">AES-256 TUNNEL</text>
        <rect x="256" y="42" width="38" height="76" rx="6" fill="#2a1122" stroke="#ff9100" stroke-width="2"/>
        <text x="275" y="83" text-anchor="middle" fill="#ffb74d" font-size="10" font-weight="bold" transform="rotate(-90 275 83)">FIREWALL</text>
        <line x1="296" y1="80" x2="314" y2="80" stroke="#00e5ff" stroke-width="2"/>
        <rect x="316" y="52" width="84" height="56" rx="8" fill="#0d2b26" stroke="#00e676"/>
        <text x="358" y="77" text-anchor="middle" fill="#69f0ae" font-size="11" font-weight="bold">Core Vault</text>
        <text x="358" y="93" text-anchor="middle" fill="#cbd5e1" font-size="9">Zero Trust</text>
      `);

    default:
      // Incident Response & Defense in Depth
      return wrap(`
        <text x="20" y="26" fill="#ffd740" font-size="11" font-family="Orbitron, sans-serif">NIST INCIDENT RESPONSE &amp; DEFENSE IN DEPTH</text>
        <rect x="18" y="52" width="88" height="56" rx="8" fill="#132240" stroke="#00e5ff"/>
        <text x="62" y="76" text-anchor="middle" fill="#00e5ff" font-size="10" font-weight="bold">1. Prepare</text>
        <text x="62" y="92" text-anchor="middle" fill="#cbd5e1" font-size="8.5">Playbooks</text>
        <rect x="116" y="52" width="88" height="56" rx="8" fill="#1f163b" stroke="#a855f7"/>
        <text x="160" y="76" text-anchor="middle" fill="#c084fc" font-size="10" font-weight="bold">2. Detect</text>
        <text x="160" y="92" text-anchor="middle" fill="#cbd5e1" font-size="8.5">SIEM Triage</text>
        <rect x="214" y="52" width="90" height="56" rx="8" fill="#2b1220" stroke="#ff3d71"/>
        <text x="259" y="76" text-anchor="middle" fill="#ff6b8b" font-size="10" font-weight="bold">3. Contain</text>
        <text x="259" y="92" text-anchor="middle" fill="#cbd5e1" font-size="8.5">Isolate &amp; Fix</text>
        <rect x="314" y="52" width="88" height="56" rx="8" fill="#092d26" stroke="#00e676"/>
        <text x="358" y="76" text-anchor="middle" fill="#00e676" font-size="10" font-weight="bold">4. Learn</text>
        <text x="358" y="92" text-anchor="middle" fill="#cbd5e1" font-size="8.5">Harden Grid</text>
      `);
  }
}
