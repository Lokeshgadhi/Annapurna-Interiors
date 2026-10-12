# Annapurna Interiors project context

Source of truth: brand `Annapurna Interiors`; founder `Lokesh Kumar Gadhi`; locality `Hyderabad, Telangana, India`; call `+91 9059072432`; WhatsApp `+91 7981058016`; email `lokeshgadhi4@gmail.com`; starting price `₹1.5 lakh`; Analytics `G-N0H3NL65C2`; confirmed production base `https://annapurnainterior.in`, configured centrally in `site.config.json`.

The site uses static HTML/CSS/JavaScript plus a same-origin `/api/leads` hosting function. The API validates inquiries and forwards them to the preserved Google Apps Script endpoint. `google-apps-script/Code.gs` saves verified leads to Google Sheets and sends customer/owner emails. Form conversion events fire only after explicit JSON success.

Client/project counts, ratings, testimonials, guarantees, factory-production claims and fixed delivery promises require owner confirmation. The production homepage intentionally omits testimonials until approved feedback is supplied.
