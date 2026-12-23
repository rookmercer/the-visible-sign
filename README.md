# The Visible Sign — site handoff

A one-page static site for **thevisiblesign.org**. Everything is in `index.html`:
markup, styles and script. There is no build step and nothing to install.

## Deploy

1. Serve `index.html` at the root of thevisiblesign.org on any static host
   (Cloudflare Pages, Netlify, Vercel, GitHub Pages, S3).
2. Turn on HTTPS and redirect `www` to the bare domain (or the reverse).
3. That is all the page needs. Its only outside request is the typeface,
   EB Garamond, loaded from Google Fonts in the `<head>`.

## Connect the inquiry form (the one thing left to do)

The page has two links, "I make films" and "I know a story". Both open the same
short form. The form is front-end only: right now `deliver()` rejects, so a
visitor who presses Send sees an error line.

In the `<script>` at the bottom of `index.html`, find the comment
`connect the form` and replace the body of `deliver(data)` with a request to
the real endpoint. It must return a Promise that resolves on success and
rejects on failure. `data` looks like this:

    { kind: "film" | "story", name, email, link, note }

`link` is only filled in for `kind: "film"`.

Example shape (fill in the real endpoint; do not ship this placeholder):

    function deliver(data){
      return fetch('FORM_ENDPOINT_URL', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function(r){ if(!r.ok) throw new Error('send failed'); });
    }

For HubSpot, post to the Forms API submission endpoint for the Cluny portal and
map `name`, `email`, `link`, `note` and `kind` to the form's fields. Ask Luke for
the portal and form IDs; none are included here.

After wiring it, submit one test of each kind and confirm both arrive.

## Please keep as is

- One screen, no scrolling, no menu. Do not add sections, navigation or a footer.
- The wording. The quotation is exactly as supplied; do not edit or re-punctuate it.
- No analytics banners, cookie pop-ups, chat widgets or badges.
- No mention of funders, grants or the university anywhere on the page.

## Optional

- Add a favicon and a social share image (`og:image`) when artwork exists.
- The slow fade-in of two phrases in the quotation is the `.veil` rule in the
  styles. Delete the two `<span class="veil ...">` wrappers to turn it off.
