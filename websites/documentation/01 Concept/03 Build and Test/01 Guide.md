# Preview a draft and build the site

You’d like to publish your site, but you haven’t finished writing **My other entry**. You can keep that [entry](/reference/glossary/#entry) as a **[draft](/reference/glossary/#draft)** and publish the rest of the site.

## Preview a draft

Open `My collection`, then `02 My other entry`. Create an empty file called `draft.webt` in that folder. Its presence tells webette the entry is a draft.

> [!WARNING]
> If your editor named the file `draft.webt.txt`, remove the extra `.txt`. Otherwise, webette will publish the entry along with the others.

Open **My collection** in the preview. The word **Draft** now appears beside **My other entry**. Follow the link. You’ll see the same label above the title, followed by your text and the illustration.

![The My site theme displays “Draft” just above the title My other entry.](block: 03 Draft.png)

By default, **Test** [includes drafts](/reference/site-settings/#preview). You can keep writing and see each change as you save.

## Check the generated files

In the console, press **Stop**, then **Build**. webette creates the files you can send to your web host.

![The webette console shows “4 pages” and “1 draft left out”.](block: 02 Generation.jpg)

The **4 pages** are the home page, **My page**, the index of **My collection** and **My entry**. The **1 draft left out** is **My other entry**.

Press **Open folder**. You’re in `_public`. Open `my-page`. The file `index.html` contains **My page** with the two text blocks you wrote.

When someone visits this page, your web server sends them the finished file. That’s how a **static website** works.

## Which folder should I keep?

Keep and back up the entire `my-site` folder. This is where you’ll edit your text, images and theme.

You can use **Test** as often as you like. Even when you see your draft in the preview, the files in `_public` stay as they were. To update them, press **Build** again.

Leave `draft.webt` in place. In the [last lesson](/cookbook/publish-a-folder/), you’ll publish the site without the draft.
