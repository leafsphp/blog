---
title: 'Eien: the speed PHP developers keep asking for'
date: 2026-12-17
author: Michael Darko
github: mychidarko
twitter: '@mychidarko'
image: /eien-speed.jpg
description: The State of PHP 2026 survey says PHP developers want better performance and plan to stay in PHP. Eien is how a Leaf app gets there, with one command and no rewrite.
---

<img src="/eien-speed.jpg" style="width:100%; border-radius: 8px; margin-bottom: 15px;" alt="Eien by Leaf. The speed PHP developers keep asking for. Requests a second on classic PHP and on Eien. Leaf MVC: 11,624 and 54,263. Leaf: 32,431 and 55,123." />

<p>
In the <a href="https://lp.jetbrains.com/the-state-of-php-2026/" target="_blank" rel="noopener noreferrer">State of PHP 2026</a> survey, 42% of PHP developers picked better performance as one of their top feature requests, and most of them plan to stay in PHP. Eien is how a Leaf app gets that speed. It takes one command and no rewrite.
</p>

---

## Meet Eien

We wanted to see how close Leaf could get to the limits of PHP itself, so we built Eien. It is Leaf's runtime, and it boots your app once and serves every request after that from memory.

Getting it is one line:

```bash
leaf install eien
```

You do not change any code. Your routes, your controllers and your `index.php` stay as they are, and `leaf serve` runs your app on Eien from then on.

The numbers we got out of it are the reason this post exists.

## How much faster

We served the same JSON route from each setup on our test Mac and counted requests per second.

<svg class="lc" viewBox="0 0 860 298" width="100%" role="img" aria-label="Requests per second on the same JSON route, classic against worker mode. Plain PHP: 40,550 and 60,232. Bare Leaf: 32,431 and 55,123. Leaf MVC: 11,624 and 54,263">
<text class="mono" x="40" y="24">// REQUESTS PER SECOND, SAME JSON ROUTE</text>
<rect class="key" fill-opacity=".28" x="40" y="38" width="10" height="10"/><text class="ax" x="56" y="47">Classic, boots on every request</text>
<rect class="key" x="270" y="38" width="10" height="10"/><text class="ax" x="286" y="47">Worker mode, boots once</text>
<text class="lbl" x="40" y="98">Plain PHP, no framework</text>
<rect class="key" fill-opacity=".28" x="270" y="70" width="316.4" height="20" rx="3"><title>Plain PHP, no framework, classic: 40,550 requests per second</title></rect>
<text class="ax" x="596.4" y="84">40,550</text>
<rect class="key" x="270" y="94" width="470.0" height="20" rx="3"><title>Plain PHP, no framework, worker mode: 60,232 requests per second</title></rect>
<text class="lbl" x="750.0" y="108">60,232</text>
<text class="lbl" x="40" y="164">Bare Leaf</text>
<rect class="key" fill-opacity=".28" x="270" y="136" width="253.1" height="20" rx="3"><title>Bare Leaf, classic: 32,431 requests per second</title></rect>
<text class="ax" x="533.1" y="150">32,431</text>
<rect class="key" x="270" y="160" width="430.1" height="20" rx="3"><title>Bare Leaf, worker mode: 55,123 requests per second</title></rect>
<text class="lbl" x="710.1" y="174">55,123</text>
<text class="lbl" x="40" y="230">Leaf MVC</text>
<rect class="key" fill-opacity=".28" x="270" y="202" width="90.7" height="20" rx="3"><title>Leaf MVC, classic: 11,624 requests per second</title></rect>
<text class="ax" x="370.7" y="216">11,624</text>
<rect class="key" x="270" y="226" width="423.4" height="20" rx="3"><title>Leaf MVC, worker mode: 54,263 requests per second</title></rect>
<text class="lbl" x="703.4" y="240">54,263</text>
<text class="ax" x="40" y="290">Our own test Mac, FrankenPHP 1.14, production mode, 32 connections, no database, median of three runs</text>
</svg>

A Leaf MVC app answers close to five times as many requests on Eien, and the slowest 1% of its requests went from about 17 ms to 1.5 ms.

**Note that** this is one machine and one route with no database. A route that spends most of its time waiting on queries will gain less.

## How we did it

Eien is built on [FrankenPHP](https://frankenphp.dev), a modern application server for PHP. FrankenPHP has a worker mode that keeps an app in memory between requests, and it is the engine under everything in that chart. We are grateful to the FrankenPHP team for it.

Putting a framework on that engine was the first half of the work:

- **`app()->run()` is the worker.** When your `index.php` reaches that line, Leaf stays there and answers requests in a loop. You do not write a separate worker script.
- **Leaf's modules clean up after every request.** A worker keeps running between visitors, so we went through Auth, Form, the database layer and the rest to make sure nothing from one request is still there for the next.
- **`leaf serve` handles the server.** It downloads FrankenPHP the first time, writes the server config for you and restarts the workers when you edit a file.

The second half was everything that was still slow once booting was out of the way. Worker mode makes those costs easy to see, and we went after them one at a time:

- **Sessions start only when a visitor needs one.** With CSRF protection on, Leaf used to start a session on every request. It now waits until your app asks for the token.
- **Expired sessions are cleared on a timer.** PHP clears them inside a random request while that visitor waits. A worker now does it after the response has gone out, and only one worker does the scan.
- **Database connections stay open.** A worker keeps its connection for the requests that follow, so you stop paying to connect every time. If the database server drops it, Leaf Db connects again and reruns the query.
- **Fixes, and a whole lot of caching.** Ending a request early with `response()->exit()` or `response()->redirect()` no longer restarts the worker. Routes, config, environment values and the Vite manifest are worked out once and stay in memory for every request after that.

The session work alone took a Leaf app with CSRF on from 1,974 to 53,458 requests a second. Both of those numbers were measured in worker mode on the same FrankenPHP, so that gain came from Leaf.

So how does any of this help anyone? PHP developers answered that themselves this year.

## What PHP developers told the survey

The State of PHP 2026 survey was run by PhpStorm together with The PHP Foundation, and about 6,500 PHP developers answered it. When they were asked for their top three feature requests, better performance came third, and 42% of them picked it.

<svg class="lc" viewBox="0 0 860 324" width="100%" role="img" aria-label="Top PHP feature requests in the State of PHP 2026 survey: native async support 46%, typed arrays 45%, better performance 42%, generics 38%, built-in debugger 24%, standardized core library functions 19%, pattern matching 11%">
<text class="mono" x="40" y="24">// TOP PHP FEATURE REQUESTS (PICK THREE)</text>
<text class="lbl" x="40" y="67">Native async support</text>
<rect class="key" x="270" y="52" width="360.3" height="22" rx="3"><title>Native async support: 46%</title></rect>
<text class="lbl" x="640.3" y="67">46%</text>
<text class="ax" x="40" y="101">Typed arrays</text>
<rect class="key" fill-opacity=".28" x="270" y="86" width="352.5" height="22" rx="3"><title>Typed arrays: 45%</title></rect>
<text class="ax" x="632.5" y="101">45%</text>
<text class="lbl" x="40" y="135">Better performance</text>
<rect class="key" x="270" y="120" width="329.0" height="22" rx="3"><title>Better performance: 42%</title></rect>
<text class="lbl" x="609.0" y="135">42%</text>
<text class="ax" x="40" y="169">Generics</text>
<rect class="key" fill-opacity=".28" x="270" y="154" width="297.7" height="22" rx="3"><title>Generics: 38%</title></rect>
<text class="ax" x="577.7" y="169">38%</text>
<text class="ax" x="40" y="203">Built-in debugger</text>
<rect class="key" fill-opacity=".28" x="270" y="188" width="188.0" height="22" rx="3"><title>Built-in debugger: 24%</title></rect>
<text class="ax" x="468.0" y="203">24%</text>
<text class="ax" x="40" y="237">Standardized core library functions</text>
<rect class="key" fill-opacity=".28" x="270" y="222" width="148.8" height="22" rx="3"><title>Standardized core library functions: 19%</title></rect>
<text class="ax" x="428.8" y="237">19%</text>
<text class="ax" x="40" y="271">Pattern matching</text>
<rect class="key" fill-opacity=".28" x="270" y="256" width="86.2" height="22" rx="3"><title>Pattern matching: 11%</title></rect>
<text class="ax" x="366.2" y="271">11%</text>
<text class="ax" x="40" y="316">Source: State of PHP 2026, PhpStorm with The PHP Foundation, 6,471 responses</text>
</svg>

Look at what came first, though. Native async support got 46%, and Eien on its own does not give you that. We did not skip it, and there is a section on it further down.

The frustrations question tells the same story as the performance answer. 31% named memory usage, performance and scalability issues among the three most frustrating things about PHP, and 27% named the lack of concurrency.

Now look at what those same developers plan to do about it.

<svg class="lc" viewBox="0 0 860 392" width="100%" role="img" aria-label="Will your main programming language be different in 12 months: no 69%, PHP 12%, Go 4%, Python 4%, TypeScript 3%, JavaScript 2%, Rust 2%, Java 1%, other 3%">
<text class="mono" x="40" y="24">// WILL YOUR MAIN LANGUAGE BE DIFFERENT IN 12 MONTHS?</text>
<text class="lbl" x="40" y="67">No</text>
<rect class="key" x="270" y="52" width="405.4" height="22" rx="3"><title>No: 69%</title></rect>
<text class="lbl" x="685.4" y="67">69%</text>
<text class="lbl" x="40" y="101">Yes, PHP</text>
<rect class="key" x="270" y="86" width="70.5" height="22" rx="3"><title>Yes, PHP: 12%</title></rect>
<text class="lbl" x="350.5" y="101">12%</text>
<text class="ax" x="40" y="135">Yes, Go</text>
<rect class="key" fill-opacity=".28" x="270" y="120" width="23.5" height="22" rx="3"><title>Yes, Go: 4%</title></rect>
<text class="ax" x="303.5" y="135">4%</text>
<text class="ax" x="40" y="169">Yes, Python</text>
<rect class="key" fill-opacity=".28" x="270" y="154" width="23.5" height="22" rx="3"><title>Yes, Python: 4%</title></rect>
<text class="ax" x="303.5" y="169">4%</text>
<text class="ax" x="40" y="203">Yes, TypeScript</text>
<rect class="key" fill-opacity=".28" x="270" y="188" width="17.6" height="22" rx="3"><title>Yes, TypeScript: 3%</title></rect>
<text class="ax" x="297.6" y="203">3%</text>
<text class="ax" x="40" y="237">Yes, JavaScript</text>
<rect class="key" fill-opacity=".28" x="270" y="222" width="11.8" height="22" rx="3"><title>Yes, JavaScript: 2%</title></rect>
<text class="ax" x="291.8" y="237">2%</text>
<text class="ax" x="40" y="271">Yes, Rust</text>
<rect class="key" fill-opacity=".28" x="270" y="256" width="11.8" height="22" rx="3"><title>Yes, Rust: 2%</title></rect>
<text class="ax" x="291.8" y="271">2%</text>
<text class="ax" x="40" y="305">Yes, Java</text>
<rect class="key" fill-opacity=".28" x="270" y="290" width="5.9" height="22" rx="3"><title>Yes, Java: 1%</title></rect>
<text class="ax" x="285.9" y="305">1%</text>
<text class="ax" x="40" y="339">Yes, another language</text>
<rect class="key" fill-opacity=".28" x="270" y="324" width="17.6" height="22" rx="3"><title>Yes, another language: 3%</title></rect>
<text class="ax" x="297.6" y="339">3%</text>
<text class="ax" x="40" y="384">Source: State of PHP 2026, PhpStorm with The PHP Foundation, 6,471 responses</text>
</svg>

69% expect to be writing the same main language a year from now, and for 92% of the people surveyed that language is PHP. Another 12% expect PHP to become their main language. Go got 4% and Rust got 2%.

We said earlier this week that PHP is home for Leaf, and these numbers are a big part of why we are so comfortable saying it. PHP developers are staying where they are and asking for more speed, so that is where we put the work.

## Most of PHP has not tried this yet

Worker mode is not new, but most of the PHP world is still not using it.

<svg class="lc" viewBox="0 0 860 358" width="100%" role="img" aria-label="PHP production runtimes in regular use: PHP-FPM 76%, FrankenPHP 13%, Laravel Octane 12%, Swoole 7%, RoadRunner 3%, ReactPHP 2%, other 5%, none 13%">
<text class="mono" x="40" y="24">// PHP PRODUCTION RUNTIMES IN REGULAR USE</text>
<text class="ax" x="40" y="67">PHP-FPM</text>
<rect class="key" fill-opacity=".28" x="270" y="52" width="396.9" height="22" rx="3"><title>PHP-FPM: 76%</title></rect>
<text class="ax" x="676.9" y="67">76%</text>
<text class="lbl" x="40" y="101">FrankenPHP</text>
<rect class="key" x="270" y="86" width="67.9" height="22" rx="3"><title>FrankenPHP: 13%</title></rect>
<text class="lbl" x="347.9" y="101">13%</text>
<text class="ax" x="40" y="135">Laravel Octane</text>
<rect class="key" fill-opacity=".28" x="270" y="120" width="62.7" height="22" rx="3"><title>Laravel Octane: 12%</title></rect>
<text class="ax" x="342.7" y="135">12%</text>
<text class="ax" x="40" y="169">Swoole</text>
<rect class="key" fill-opacity=".28" x="270" y="154" width="36.6" height="22" rx="3"><title>Swoole: 7%</title></rect>
<text class="ax" x="316.6" y="169">7%</text>
<text class="ax" x="40" y="203">RoadRunner</text>
<rect class="key" fill-opacity=".28" x="270" y="188" width="15.7" height="22" rx="3"><title>RoadRunner: 3%</title></rect>
<text class="ax" x="295.7" y="203">3%</text>
<text class="ax" x="40" y="237">ReactPHP</text>
<rect class="key" fill-opacity=".28" x="270" y="222" width="10.4" height="22" rx="3"><title>ReactPHP: 2%</title></rect>
<text class="ax" x="290.4" y="237">2%</text>
<text class="ax" x="40" y="271">Other</text>
<rect class="key" fill-opacity=".28" x="270" y="256" width="26.1" height="22" rx="3"><title>Other: 5%</title></rect>
<text class="ax" x="306.1" y="271">5%</text>
<text class="ax" x="40" y="305">None</text>
<rect class="key" fill-opacity=".28" x="270" y="290" width="67.9" height="22" rx="3"><title>None: 13%</title></rect>
<text class="ax" x="347.9" y="305">13%</text>
<text class="ax" x="40" y="350">Source: State of PHP 2026, PhpStorm with The PHP Foundation, 6,471 responses</text>
</svg>

Three out of four developers in the survey run PHP-FPM in production, where PHP starts from nothing on every single request. FrankenPHP sits at 13%. The interesting part is what happened when the survey asked about FrankenPHP directly.

<svg class="lc" viewBox="0 0 860 256" width="100%" role="img" aria-label="Would you consider using FrankenPHP in production: yes definitely 13%, maybe or interested in trying 41%, probably not 12%, definitely not 3%, not familiar with FrankenPHP 30%">
<text class="mono" x="40" y="24">// WOULD YOU CONSIDER FRANKENPHP IN PRODUCTION?</text>
<text class="lbl" x="40" y="67">Yes, definitely</text>
<rect class="key" x="270" y="52" width="111.1" height="22" rx="3"><title>Yes, definitely: 13%</title></rect>
<text class="lbl" x="391.1" y="67">13%</text>
<text class="lbl" x="40" y="101">Maybe, interested in trying</text>
<rect class="key" x="270" y="86" width="350.4" height="22" rx="3"><title>Maybe, interested in trying: 41%</title></rect>
<text class="lbl" x="630.4" y="101">41%</text>
<text class="ax" x="40" y="135">Probably not</text>
<rect class="key" fill-opacity=".28" x="270" y="120" width="102.5" height="22" rx="3"><title>Probably not: 12%</title></rect>
<text class="ax" x="382.5" y="135">12%</text>
<text class="ax" x="40" y="169">Definitely not</text>
<rect class="key" fill-opacity=".28" x="270" y="154" width="25.6" height="22" rx="3"><title>Definitely not: 3%</title></rect>
<text class="ax" x="305.6" y="169">3%</text>
<text class="ax" x="40" y="203">Not familiar with FrankenPHP</text>
<rect class="key" fill-opacity=".28" x="270" y="188" width="256.4" height="22" rx="3"><title>Not familiar with FrankenPHP: 30%</title></rect>
<text class="ax" x="536.4" y="203">30%</text>
<text class="ax" x="40" y="248">Source: State of PHP 2026, PhpStorm with The PHP Foundation, 6,471 responses</text>
</svg>

More than half said yes or maybe, and another 30% have not heard of it. That is a lot of people who want the speed and have not had an easy way in. Eien is meant to be that way in for Leaf apps. You never have to learn what a Caddyfile is, although you can write your own if you want to.

## What an Eien app looks like

This is a complete Eien app:

```php
<?php

require __DIR__ . '/vendor/autoload.php';

app()->get('/users', function () {
    $users = db()
        ->select('users')
        ->all();

    return response()->json($users);
});

app()->run();
```

If that looks like every other Leaf app you have written, that is the whole idea. There is no server class to set up and no special entry file, and Leaf MVC apps work the same way.

On classic PHP that file is loaded, run and thrown away for every request. Under Eien it runs once and Leaf keeps answering from memory. Leaf MVC has the most to boot, which is why it gains the most in the chart at the top. In worker mode Leaf also runs at about 90% of the speed of plain PHP with no framework at all, which is pretty insane.

**Starting a new app?** Say yes when `leaf create` asks about Eien, or pass the flag:

```bash
leaf create my-app --eien
```

**Already have an app?** It needs Leaf 5.1 or newer. Update the CLI, install Eien, then update your packages so every module has its worker cleanup:

```bash
leaf update
leaf install eien
composer update
```

Then run `leaf serve`. The first run downloads FrankenPHP, about 206 MB, and the Engine line on the opening screen should say Eien.

Before you ship it:

- **Swap any raw `exit()` or `die()` for `response()->exit()`.** The raw ones still send the right response, but they make the worker boot again.
- **Move per-visitor data out of static properties.** A static now outlives the request, so that data belongs in the session, the database or the request. Leaf's own modules already clear theirs between requests.
- **Compare when something looks off.** `leaf serve --classic` runs the same app on PHP's built-in server.

The [Eien docs](https://leafphp.dev/docs/eien) cover each of these with examples. An app on Leaf 4 needs the [upgrade guide](https://leafphp.dev/docs/upgrade-guide) first.

## What about async?

Back to the top of that survey chart. Native async was the number one request at 46%, ahead of better performance, and it would be strange to write a whole post about speed and walk past it.

Eien is not async. Worker mode removes the time PHP spends booting, and a route that calls three APIs and waits for each one in turn is just as slow as it was before. Real async is a job for PHP itself, but what we could do was look at the two everyday cases where that waiting hurts the most and ship them with Eien.

**1. Calling several APIs at once.** `fetch()->all()` sends a list of requests at the same time and waits for them together:

```php
app()->get('/dashboard', function () {
    $responses = fetch()->all([
        'users' => 'https://api.example.com/users',
        'orders' => 'https://api.example.com/orders',
        'stock' => 'https://api.example.com/stock',
    ]);

    $dashboard = [
        'users' => $responses['users']->data,
        'orders' => $responses['orders']->data,
        'stock' => $responses['stock']->data,
    ];

    return response()->json($dashboard);
});
```

We tried it with three calls that each take one second to answer.

<svg class="lc" viewBox="0 0 860 154" width="100%" role="img" aria-label="Three API calls that each take one second. One after the other they took 3.02 seconds. With fetch all they took 1.01 seconds.">
<text class="mono" x="40" y="24">// THREE API CALLS OF ONE SECOND EACH, SECONDS UNTIL THE ROUTE ANSWERS</text>
<text class="ax" x="40" y="67">One after the other</text>
<rect class="key" fill-opacity=".28" x="270" y="52" width="405.5" height="22" rx="3"><title>One after the other: 3.02 seconds</title></rect>
<text class="ax" x="685.5" y="67">3.02 s</text>
<text class="lbl" x="40" y="101">With fetch()->all()</text>
<rect class="key" x="270" y="86" width="135.6" height="22" rx="3"><title>With fetch()->all(): 1.01 seconds</title></rect>
<text class="lbl" x="415.6" y="101">1.01 s</text>
<text class="ax" x="40" y="146">Our own test Mac, a local API that waits one second before answering. Lower is better.</text>
</svg>

Each entry can also be a full request:

```php
$responses = fetch()->all([
    'profile' => 'https://api.example.com/me',
    'invite' => [
        'url' => 'https://api.example.com/invites',
        'method' => 'POST',
        'data' => ['email' => $email],
    ],
]);
```

Fetch runs up to 10 requests at a time by default, so a long list does not open hundreds of connections at once. You can change that whenever you want to. No extension and no special server needed, just:

```bash
leaf install fetch
```


**2. Work the visitor should not wait for.** `defer()` runs a callback after the response has been sent:

```php
app()->post('/transfers', function () {
    $amount = request()->get('amount');

    // ... move the money

    defer(function () use ($amount) {
        fetch([
            'method' => 'POST',
            'url' => 'https://exp.host/--/api/v2/push/send',
            'headers' => ['Content-Type' => 'application/json'],
            'data' => [
                'to' => '...',
                'title' => 'Transfer successful',
                'body' => "Your transfer of USD $amount has been sent.",
            ],
            'timeout' => 5,
        ]);
    });

    return response()->json([
        'message' => 'Transfer complete'
    ]);
});
```

Here a money transfer answers straight away, and the push notification goes out through Expo afterwards, which allows for a snappy response so users don't have to wait for non-essential stuff. On Eien, a test route with two seconds of deferred work answered in 4 ms, and the same route on PHP-FPM answered in 18 ms. `defer()` is built into Leaf 5.2, so `composer update` is all it takes.

**Note that** deferred work keeps its worker busy until it finishes, so it is meant for jobs that take moments. Anything long still belongs in a queue, and a route that defers is worth rate limiting.

Neither of these is async, and we are not going to call them that. They cover the two places where most apps feel the wait today.

## A nicer leaf serve

We also gave `leaf serve` a new screen this week. It tells you which engine is serving your app and prints one line for every request, with the status and how long it took:

```txt
  Leaf v5.2.0

  ➜  Local:   http://localhost:5500
  ➜  Engine:  Eien (worker mode, restarts when files change)
  ➜  Classic: leaf serve --classic

  Press Ctrl+C to stop

  13:07:23  200  GET    /  5.6ms
  13:07:23  404  GET    /nope  1.1ms
```

If you ever want PHP's built-in server back, it is one flag away, and it prints the same request lines:

```bash
leaf serve --classic
```

When you are ready to deploy, `leaf serve --prod` serves the way production does, with no file watching and two workers per CPU core. On a server without the Leaf CLI you can run `php vendor/bin/eien serve --prod` instead.

## What Eien does not do yet

- **Windows and Intel Macs.** Worker mode runs on Apple Silicon Macs and on Linux. On Windows and Intel Macs `leaf serve` keeps using PHP's built-in server, so installing Eien is safe and changes nothing there. Windows support is something we want to add.
- **WebSockets.** `app()->ws()` was removed in Leaf 5 and Eien does not replace it yet.
- **Shared hosting.** Eien needs a machine where it can keep a process running, like a VPS. On a shared plan your Leaf app runs the classic way, which is still completely fine. Even without Eien, a base Leaf app cooks at about 80% of the speed of plain PHP with no framework at all.

## Try it

Eien 5.1, Leaf 5.2, Leaf Fetch 5.1, Leaf CLI 5.2 and Leaf MVC core 5.7 are all out, and everything in this post works on them today. If your app is on older versions, the three commands under "What an Eien app looks like" get you there.

<div class="post-cta not-prose">
  <div>
    <strong>Try Eien on your app</strong>
    <span>One command to install, and no rewrite.</span>
  </div>
  <a href="https://leafphp.dev/docs/eien">Read the Eien docs <i aria-hidden="true">→</i></a>
</div>

Thank you to everyone who has tried Eien since it came back this month and told us what broke. If you run it on a real app, we would love to hear how it goes on [Discord](https://discord.gg/Pkrm9NJPE3) or on X at [@leafphp](https://x.com/leafphp).
