# Let’s Chat English Alexa Skill

This package connects an Amazon Alexa custom skill to the website endpoint at `https://letschatenglish.net/api/alexa`.

## Included

- English (US) and Portuguese (Brazil) interaction models
- English-only lessons and help in both locales. pt-BR uses an American English voice at 90% pace, simpler prompts, and English reprompts; recognition configuration remains in its approved locale.
- Both invocation names remain **lets chat english** in Amazon’s approved configuration. The live U.S. simulator also successfully opened this skill with **open let's english**; the homepage uses that owner-requested phrase. The backend update is deployed independently of the models.
- The local pt-BR model now contains additive English commands and English answer synonyms. This is a tested, unpublished recognition update: import/build/test it in Amazon before publishing. The live Brazilian model did not recognize the English command "pronunciation" during verification. No invocation, locale, endpoint, or distribution configuration has been changed.
- Daily five-question practice using the website's current question rotation
- Seven deterministic daily phrasal verbs sourced from the existing generated phrasal-verbs library
- Stateful next, repeat, meaning, and example commands for the current phrasal verb
- A seven-question daily phrasal-verb challenge based on that day's lesson
- Three-question vocabulary practice
- Repeat-after-me pronunciation prompts with practical speaking tips
- Repeat, help, language guidance, stop, and cancel behavior
- Amazon request signature, timestamp, and Skill ID verification

## Amazon Developer Console setup

1. Create a Custom Alexa Skill named **Let’s Chat English**.
2. Add the English (US) and Portuguese (Brazil) locales.
3. Import the matching JSON files from `skill-package/interactionModels/custom/`.
4. Set the HTTPS endpoint to `https://letschatenglish.net/api/alexa` and choose the trusted-certificate option.
5. Copy the generated Skill ID.
6. Add that Skill ID to the Cloudflare Worker as an encrypted secret named `ALEXA_SKILL_ID`.
7. Build both interaction models, then test launch, daily practice, daily phrasal verbs, the phrasal-verb challenge, vocabulary, pronunciation, repeat, and stop in the Alexa simulator.

Changing an invocation name cannot be done by endpoint code. In the Amazon Developer Console, replace each locale's development interaction model with these files, rebuild the models, and retest the example phrases. An invocation-name change to an already certified skill requires a new certification submission and approval.

The endpoint must be deployed before the Alexa simulator can reach it. Deployment, export-compliance confirmation, and Amazon certification are separate final steps and are not performed by this package.
