# CivicVillage: AI-Powered Issue Reporting & Emergency Alert System
**Hackathon Demo Script**

## Introduction (1 min)
**Speaker:** "Welcome! We are presenting **CivicVillage**, a next-generation civic issue reporting and predictive health/emergency system. What sets our project apart is our backend brain: **Gemma 4**. Instead of traditional if/then logic, Gemma acts as a high-level reasoning agent to spot patterns, analyze reports, and trigger life-saving actions."

## Feature 1: The Community Reporting Dashboard (1 min)
*Action: Open the CivicVillage Web App (Dashboard & Map view)*
**Speaker:** "First, we have our real-time reporting system. Citizens can report infrastructure issues, health hazards, or emergencies."
*Action: Submit a new report for a flooded road or open manhole.*
**Speaker:** "As soon as the report is submitted, it is dynamically mapped onto our dashboard for local authorities. The system aggregates this data, allowing city planners to visually track problem hotspots in real-time."

## Feature 2: Predictive Weather & Disease Alerts (The 'Brain' at Work) (1.5 mins)
**Speaker:** "Now for our flagship feature. CivicVillage isn't just reactive; it's proactive. We've built an AI agent using **Gemma 4** that acts like a NASA-level pattern recognition engine. We monitor local weather forecasts and historical disease outbreaks."
*Action: Show the API triggering mechanism (`/api/ai/weather-alert`)*
**Speaker:** "We aren't just using a simple threshold trigger. In our live server, the AI studies the *rate of change* in rainfall. For this demo, we've simulated an exponential growth pattern in rainfall (e.g., 20mm -> 50mm -> 110mm) crossing our historical safety threshold."
*Action: Execute the API route.*
**Speaker:** "Gemma analyzes this accelerating pattern, cross-references it with local historical data (like Dengue or Cholera outbreaks linked to flooding), and decides if an emergency threshold has been breached. It realizes this pattern is dangerous and generates a specialized warning."

## Feature 3: USB Debugging SMS Gateway (The 'Wings') (0.5 mins)
*Action: Show the phone screen physically or mirrored on screen.*
**Speaker:** "To make the model truly impactful, we gave it wings using Python scripts. Instead of relying on paid services like Twilio, we've turned a standard Android phone into an SMS Gateway via USB Debugging (`adb shell cmd phone sms send-text`)."
*Action: The phone receives the SMS live!*
**Speaker:** "As you can see, the moment Gemma 4 identified the exponential rainfall threat, our local Node.js/Python environment seamlessly executed the ADB command to blast a free SMS alert directly to the registered local authority's phone."

## Conclusion
**Speaker:** "By combining real-time mapping, Gemma 4's advanced pattern recognition, and an innovative zero-cost SMS gateway, CivicVillage provides a complete, intelligent pipeline from problem detection to emergency notification. Thank you!"
