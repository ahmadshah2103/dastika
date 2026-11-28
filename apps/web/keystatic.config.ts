import { config, fields, collection, singleton } from "@keystatic/core";

// GitHub mode writes to ahmadshah2103/dastika. The repo's default branch is main.
// pathPrefix keeps content inside apps/web when Keystatic commits to the repo.
export default config({
  storage: {
    kind: "github",
    repo: "ahmadshah2103/dastika",
    pathPrefix: "apps/web",
  },
  ui: {
    brand: {
      name: "Dastika",
    },
    navigation: ["products", "makers", "---", "settings"],
  },
  collections: {
    products: collection({
      label: "Products",
      slugField: "title",
      path: "src/content/products/*",
      format: { data: "json" },
      schema: {
        title: fields.slug({
          name: {
            label: "Title",
            description: "The name of the piece, as you want it on the shop.",
          },
          slug: {
            description: "This becomes the page address. The suggestion is usually right.",
          },
        }),
        maker: fields.relationship({
          label: "Maker",
          collection: "makers",
          description: "Who made this? If their name is not in the list, add them under Our makers first.",
          validation: { isRequired: true },
        }),
        category: fields.conditional(
          fields.select({
            label: "Category",
            description: "Painting or clothes. This chooses the next question.",
            options: [
              { label: "Painting", value: "painting" },
              { label: "Clothes", value: "clothes" },
            ],
            defaultValue: "painting",
          }),
          {
            painting: fields.object({
              dimensions: fields.text({
                label: "Dimensions",
                description: "Width, height and depth. Write what you measured, for example 6 in by 6 in by 1 in.",
                validation: { isRequired: true },
              }),
            }),
            clothes: fields.object({
              size: fields.text({
                label: "Size",
                description: "The size you would tell a buyer. If it is cut to fit, write Made to measure.",
                validation: { isRequired: true },
              }),
            }),
          },
        ),
        code: fields.text({
          label: "Item code",
          description: "A short code you can say on WhatsApp. Each piece needs its own code. Do not reuse one.",
          validation: { isRequired: true },
        }),
        price: fields.integer({
          label: "Price in Rs",
          description: "The price in whole rupees. Do not add commas or the word Rs.",
          validation: { isRequired: true, min: 0 },
        }),
        materials: fields.text({
          label: "Materials",
          description: "What it is made from. Leave this blank if you are not sure.",
        }),
        description: fields.text({
          label: "Description",
          description: "A few sentences about this piece. Leave this blank if you would rather explain it on WhatsApp.",
          multiline: true,
        }),
        status: fields.select({
          label: "Status",
          description: "Available means it can be ordered now. Sold means it has gone. Made to order means it is made after someone asks.",
          options: [
            { label: "Available", value: "available" },
            { label: "Sold", value: "sold" },
            { label: "Made to order", value: "made-to-order" },
          ],
          defaultValue: "available",
        }),
        images: fields.array(
          fields.object({
            src: fields.image({
              label: "Photo",
              description: "A daylight photo of this piece.",
              directory: "public/images/products",
              publicPath: "/images/products/",
              validation: { isRequired: true },
            }),
            alt: fields.text({
              label: "Alt text",
              description: "Say what is in the photo, in one short sentence. Someone who cannot see the picture reads this.",
              validation: { isRequired: true },
            }),
          }),
          {
            label: "Photos",
            description: "Add at least one daylight photo. The first photo is the one people see in the shop.",
            itemLabel: () => "Photo",
            validation: { length: { min: 1 } },
          },
        ),
      },
    }),
    makers: collection({
      label: "Makers",
      slugField: "name",
      path: "src/content/makers/*",
      format: { data: "json" },
      schema: {
        name: fields.slug({
          name: {
            label: "Name",
            description: "Their name, as it should appear on the site.",
          },
        }),
        bio: fields.text({
          label: "Short bio",
          description: "A few sentences about them. Leave this blank if you are not sure.",
          multiline: true,
        }),
        photo: fields.image({
          label: "Photo",
          description: "A photo of them, if you have one.",
          directory: "public/images/makers",
          publicPath: "/images/makers/",
        }),
        photoAlt: fields.text({
          label: "Photo alt text",
          description: "If you added a photo, say who is in it, in one short sentence.",
        }),
      },
    }),
  },
  singletons: {
    settings: singleton({
      label: "Site settings",
      path: "src/content/settings",
      format: { data: "json" },
      schema: {
        heroTitle: fields.text({
          label: "Hero text",
          description: "The big words on the home page. Put each line on its own line.",
          multiline: true,
        }),
        heroLede: fields.text({
          label: "Hero supporting text",
          description: "The sentence under those words.",
          multiline: true,
        }),
        dropName: fields.text({
          label: "Drop name",
          description: "The name of this drop. It can stay as The drop.",
        }),
      },
    }),
  },
});
