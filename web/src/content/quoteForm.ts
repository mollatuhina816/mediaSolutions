const FORMS = {
  demo: 'https://demo.aspiringmediasolutions.in',
  main: 'https://quote.aspiringmediasolutions.in/intake',
}

/**
 * Where "Get Free Quote" leads. A built site uses the main form and `npm run dev` the demo form.
 * A test site sets QUOTE_FORM=demo; anything unknown falls back to this rule.
 */
export const quoteFormURL = () => {
  const chosen = process.env.QUOTE_FORM
  if (chosen === 'demo' || chosen === 'main') return FORMS[chosen]
  return process.env.NODE_ENV === 'production' ? FORMS.main : FORMS.demo
}
