---
title: 'Introducing Shield: security work for teams with no security team'
date: 2026-12-22
author: Michael Darko
github: mychidarko
contributors:
  - console45
twitter: '@mychidarko'
image: /shield.png
description: Shield is a new security product from the Leaf team. It checks what an attacker can see from outside, reads your server, its logs, its packages and your payment code, and waits for your yes before anything changes. It is in early access today.
---

<img src="/shield.png" style="width:100%; border-radius: 8px; margin-bottom: 15px;" alt="Shield by Leaf. An example outside check report with five findings. The first reads: admin panel reachable from the internet. The other four are blacked out. Headline: What can a stranger see about your company?" />

<p>
Right now, somebody you will never meet is going through a list of servers, looking for one with a door left open. Yours is on the list, and so is everyone's. We learnt that the hard way and that took us down a wormhole of security concepts and what most small teams lack. Most of the teams we talk to have no security person to look back, just a developer or two, a server somebody set up a while ago, and a hope that nobody is looking too closely. We built <a href="https://shield.leafphp.dev">Shield</a> for this, and today we are opening early access. You can <a href="https://shield.leafphp.dev">see what it does</a> or <a href="https://shield.leafphp.dev/#contact">request a check</a> for your own site.
</p>

---

## Where this came from

Shield started as hands-on security work for a private company that had no security team. I did that work with [Cosmos Appiah](https://github.com/console45), and by the end of it we had a set of playbooks that I kept wishing I could hand to every small team I know.

Two things from that kind of work stay with me, because neither of them needs a password.

- ***The first is route mapping.*** A hidden route that refuses you with a "not allowed" answer is telling you it exists, and a route that does not exist says "not found". That small difference is enough for someone to build a list of your real routes and keep hitting each one, looking for the weak spot.

- ***The second is more creative.*** Many apps let customers set a webhook address. Point that address at the company's own internal addresses and the requests come from the app itself, which the firewall trusts. The answers then show which internal services and routes exist. This has a name, **server-side request forgery**, and it is one of the more common ways into a network. We've done some work to guard against this in Leaf, [more on this later](#something-for-every-leaf-app).

Neither of these shows up when you run a typical scanner against your home page, and both are easy to close once somebody points at them. Most security problems on a small team are like that. Shield is how we point at them.

## What Shield does

Shield does the work a security person would do in their first weeks at your company. It finds what is exposed and ranks it by how bad it is, then it hands your team one report, written in plain words, with a fix beside each item.

It does not replace the need for a security expert, it just automates some of the common security checks and a couple of not-so-common ones, which makes it even better in the hands of a trained professional.

A first run is short. You sign a letter that names the site Shield may check and the time window it may check it in. The outside check runs inside that window. After that you install the relay on your server, and it reads the server once. What comes back is a list of findings ranked from critical to low, and your team decides which fixes go ahead.

Under that, Shield has five checks you can use today and one part that is planned.

- ***The outside check*** looks at your company the way an attacker without a password does. It finds your subdomains from public certificate records, checks your mail records to see if your domain can be spoofed, looks for keys leaked in your public code repos, and checks whether settings files or admin panels answer to the whole internet. It also maps your routes the way an attacker would, so you get to read the list of exposed routes yourself. The outside check never logs in, never guesses a password and never exploits what it finds, and the deeper parts of it only run after you sign a letter that names the site and the time window.

- ***The relay*** runs on your server and reads what the outside check cannot see, which covers things like who can sign in, what is listening on which port, how the web server is configured, which files hold secrets and what the logs say about recent visitors. It is read-only, and it never prints a key or a password. It is built for a plain Linux server on any cloud, and we have tested it on Ubuntu, Debian and Rocky Linux so far.

- ***The log check*** adds what has been happening to the server. It reads the last seven days of the logs the server already keeps: web requests, web server errors, app logs and sign-ins. The report covers things like requests for files that should never be served and whether any were answered, repeated posts to your sign-in routes, SSH guessing and new admin accounts. What leaves the server is counts, addresses, account names and dates. A log message, a query string or the value of a secret never does.

- ***The package check*** lists the software on the server with its versions, from system packages to what each app pins in its Composer, npm, Yarn and Go files. That list is then matched against public vulnerability data from [OSV](https://osv.dev). You get the packages known to be malicious, the vulnerabilities that are being used in real attacks, one update line per package, and the programs no package owns, which no update will ever reach. The match sends package names and versions and nothing else, and it can be run again on a schedule so a vulnerability published next week is found next week.

- ***The payment check*** is for apps that take money. It reads your code from a copy on your own machine and finds each place the app talks to a payment provider. For each one it reports whether a webhook checks its signature, whether a payment is confirmed by its own status, whether the amount and currency are compared with what you expected, and whether a webhook remembers the events it has already handled. It has rules for Stripe, Paystack, Paddle, Flutterwave, PayPal, Lemon Squeezy, Razorpay and Square.

## Nothing changes without your yes

A tool that can read your server is worth attacking, so we kept Shield's reach as small as we could.

Shield reads freely and changes nothing. Every finding comes with a fix written in plain words, along with who the fix could break and how to undo it, and then it waits for someone on your team to approve or decline. Your team keeps the keys and makes the deploys.

The reading itself is done through your own Claude account. The relay collects facts about the server, and your Claude reads those facts against our playbooks to produce the report. This means your logs never pass through Leaf, and we never bill you for AI.

## Three checks you can run today

You do not have to wait for a place in early access. These three come from the same playbooks, and each one takes a few minutes. The first two are things the outside check looks for, and the third is the kind of thing the relay reads.

**1. A secret you deleted from git is still in git.** Deleting a `.env` file in a later commit leaves it in the history, where anyone with a copy of the repo can read it.

```bash
git log --all --full-history --oneline -- .env
```

If that prints anything, treat every key in the file as burned and replace it.

**2. Your site may be serving its own settings.** Scanners ask every site on the internet for `.env`, `.git` and backup files, all day.

```bash
curl -i https://your-site.com/.env
curl -i https://your-site.com/.git/config
```

If either one comes back with the file's contents, block hidden files in the web server and replace every key that was in them.

**3. SSH should not answer the whole internet.** Check what the server accepts:

```bash
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication'
```

You want `no` on both. After that, close port 22 to the public and reach the server over a private network.

If all three come back clean, that is a good afternoon's work. Shield exists for the long list after them.

## Something for every Leaf app

The webhook trick bothered us enough that we did not want to leave it as a line in a report. If your app fetches a URL that a user typed in, it has the same weak spot, and the fix is fiddly to write by hand.

So we wrote the fix once. Leaf Fetch now has a guard for URLs you did not write yourself:

```php
$response = fetch([
  'url' => $webhookUrl,
  'guard' => true,
]);
```

With the guard on, Fetch refuses addresses that point at private networks, at the machine itself or at your own app. It checks every redirect along the way, and it connects to the exact address it checked so the answer cannot change between the check and the request. A refused URL throws an exception that tells you why. The guard shipped in Fetch v5.1.0. Since v5.2.0 it also guards the answer, because the server at that address belongs to somebody else: reading stops at 1 MiB, the whole request gets 30 seconds, a compressed answer is not expanded and no cookies are kept. The rules behind it are written down with a shared list of test cases, so the same guard can be built for other languages later.

A lot of other modules went through Shield checks, and we found some other things we could tighten to keep most apps safe with no configuration. If you've not updated your Leaf modules this week, take a quick minute to run `composer update`.

## What this version does not cover

Shield is new, and the first version is small on purpose. Every check passes its tests against servers and apps we broke on purpose. We're opening early access for teams to play around with Shield and see how well guarded their apps are based on our playbooks. The relay sees only the server it is installed on, so cloud accounts and managed services are outside its reach for now. It cannot be installed on shared hosting. It also will not help in the middle of a breach, which is a different kind of work. The log check sees the address of each request and not its body, and the package check does not read apps inside containers yet.

<div class="post-cta not-prose">
  <div>
    <strong>Ask for an outside check</strong>
    <span>Tell us who you are and which site to look at, and we will reply to arrange the letter and a time window.</span>
  </div>
  <a href="https://shield.leafphp.dev/#contact">Request a check <i aria-hidden="true">→</i></a>
</div>

We are taking on a few companies at a time while Shield is in early access. If your team has been putting off security because there is nobody to own it, [tell us about your setup](https://shield.leafphp.dev/#contact), or come find us on [Discord](https://discord.gg/Pkrm9NJPE3).
