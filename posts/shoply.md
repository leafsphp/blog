---
title: "Don't build your store from scratch"
date: 2026-12-24
author: Michael Darko
github: mychidarko
twitter: '@mychidarko'
image: /shoply-0-5.jpg
description: You can get an AI to build you an online store, and you will spend days prompting your way to cancellations, stock and receipts. Shoply is that store, already built, and one prompt sets it up. Here is what is in it after v0.4 and v0.5.
---

<img src="/shoply-0-5.jpg" style="width:100%; border-radius: 8px; margin-bottom: 15px;" alt="Shoply by Leaf. Headline: Don't build your store from scratch. Beside it, the Shoply point of sale with four products in the cart, a total of 106 dollars, 120 dollars cash given and 14 dollars change." />

<p>
"Hey Claude! Build me an online store" is a prompt you've probably run before this year. You get a product page, a cart and a pretty good checkout with your payment provider connected. Then the problems start showing up: two people buy the last item at the same moment, canceling an order that was already paid, sending the right email at the right time. Every issue ends up being another prompt, another round of testing, and more code that only your agents have ever read. <a href="https://shoply.leafphp.dev">Shoply</a> is our answer to that: the store is already built, and your agent only has to install it.
</p>

---

## One prompt, and the store is there

Shoply is an open source ecommerce package that comes with products, orders, customers, checkout, a point of sale and a finished admin, and all of it lives in your own app and your own database.

On [shoply.leafphp.dev](https://shoply.leafphp.dev) there is a button called **Install with AI**. It copies a prompt you can paste into Claude Code, Cursor or any other coding agent. The prompt tells the agent to run two commands, ask you for your store name and currency, ask who should be allowed into the admin, and ask whether you take payments online. It also tells the agent what to leave alone, so it does not start writing routes, views or migrations for things Shoply already has.

That is the whole setup. Your agent spends its effort on a few questions and a config file, and none of it on writing a store.

If you would rather do it by hand, it is two commands:

```bash
composer require leafs/shop:^0.5
php leaf shop:migrate
```

## What you get

Here is what is in Shoply's box today. Each of these is a thing you would otherwise be describing to an agent, reviewing and fixing.

- **An admin for whoever runs the store.** Products, orders, customers and settings, laid out like the store admins people already know. Press Cmd K or Ctrl K to search customers, orders, products and pages.
- **Checkout.** Online payments go through Stripe or Paystack and land in your own account. Prices are worked out on the server for every kind of order.
- **Staff and roles.** Owner, manager, cashier, inventory and finance come ready, and every route checks permissions on the server.
- **Stock you can explain.** Every adjustment is kept with its reason and who made it, so you can read back how a count got to where it is.
- **A timeline on every order.** Placed, paid, shipped, delivered, and every email or text the store sent. Staff can leave comments for each other that customers never see.
- **Printing.** A packing sheet for the team, every unfulfilled order in one print, and invoices and receipts for customers.
- **Events and webhooks** such as `order.paid`, so your own code can react to what happens in the store.

## A till in the browser

Shoply also works at the counter. It takes all the annoying parts of selling in-person and simplifies them into a quick press of a button. You scan a barcode or type part of a product name, and the product lands in the cart. A USB or Bluetooth scanner works with no setup, and Shoply even handles generating stickers for products on shelves. Sellers can also skip the external barcode scanners and scan directly with their phones or PCs.

When the cart is right, the customer pays with cash, card terminal or transfer. For cash, sellers type what they handed over and the till shows the change. Shoply records the sale and takes the items out of stock, and Print receipt gives a receipt sized for an 80mm receipt printer.

## You don't need a Leaf app

Shoply started as something you add to a Leaf app. With standalone mode, it is a product you can run by itself. You come for Shoply, you get Shoply, and you never have to learn a framework or write a line of PHP to use it.

Turn it on and Shoply is the whole app. It has its own sign-in for your staff, its own admin, the till, and an API your storefront can call for products and orders.

That fits two kinds of people:

- **You already have a storefront.** Maybe your agent built it in React or Next.js last month. Keep it. Point it at Shoply's API, and Shoply handles everything behind it.
- **You only sell in person.** You have no website and do not want one. The admin and the till are all you need.

It is one line of config, and your agent can set it up for you. The "Copy the standalone prompt" link on [shoply.leafphp.dev](https://shoply.leafphp.dev) gives it everything it needs, starting from an empty folder:

```php
// config/shop.php
return [
    'standalone' => true,
    'cors' => ['https://mystore.com'],
];
```

`cors` lists the sites that may call the storefront API. The admin API is never opened to other sites.

If you are building your whole store in Leaf, nothing changes. Shoply still installs into your app, with the admin at `/shop` and your storefront beside it.

## Let your agent build the part that is yours

AI is good at building the things that make your store different: the pages your customers see, the brand, the odd feature nobody else has. It is a poor use of your time and your tokens to have it rebuild order status, stock counts and receipts, which work the same way in every store.

So give it the store, and point it at the part that is yours.

The open source version of Shoply is free and will stay free. The [docs](https://leafphp.dev/docs/utils/shop) cover setup, payments and the storefront API, and the full list of changes is on the [releases page](https://github.com/leafsphp/shop/releases).

## Shoply Studio

Everything above is free, and you host it yourself. Some people would rather not run a server at all, so we are building [Shoply Studio](https://shoply.leafphp.dev/studio), the same store hosted by the Leaf team.

Studio is planned to add the parts that a self-hosted store leaves to you:

- **Store templates.** A finished shop for your customers in your logo and colours, so you can start selling without building a storefront.
- **Emails and texts sent for you.** Each plan will include a monthly allowance, and you can bring your own provider.
- **Payments and upkeep.** Take payments through Studio or connect your own provider, on a store we keep secure and up to date.
- **Every store in one admin.** One sign-in for all your shops.

It will start at $25 a month, which covers your first $10,000 in monthly sales, then 0.25% of sales above that, and never more than $499 a month. Studio is not open yet. You can leave your email on the [Studio page](https://shoply.leafphp.dev/studio) and we will send one message when it is.

Shoply is still in beta, so if something feels off, please [open an issue](https://github.com/leafsphp/shop/issues).
