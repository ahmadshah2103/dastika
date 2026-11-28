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
        title: fields.slug({ name: { label: "Title" } }),
        maker: fields.relationship({
          label: "Maker",
          collection: "makers",
          description: "Optional until a maker page exists.",
        }),
        category: fields.select({
          label: "Category",
          options: [
            { label: "Painting", value: "painting" },
            { label: "Clothes", value: "clothes" },
          ],
          defaultValue: "painting",
        }),
        code: fields.text({
          label: "Item code",
          description: "A short code for WhatsApp, such as DT-04.",
        }),
        price: fields.integer({
          label: "Price in Rs",
          description: "Whole rupees.",
          validation: { min: 0 },
        }),
        size: fields.text({
          label: "Size",
          description: "Dimensions or garment size.",
        }),
        materials: fields.text({
          label: "Materials",
        }),
        description: fields.text({
          label: "Description",
          multiline: true,
        }),
        status: fields.select({
          label: "Status",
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
            description: "The first photo is the one people see in the shop and when the page is shared.",
            itemLabel: () => "Photo",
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
        name: fields.slug({ name: { label: "Name" } }),
        bio: fields.text({
          label: "Short bio",
          multiline: true,
        }),
        photo: fields.image({
          label: "Photo",
          directory: "public/images/makers",
          publicPath: "/images/makers/",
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
          description: "One line of the headline per line.",
          multiline: true,
        }),
        heroLede: fields.text({
          label: "Hero supporting text",
          multiline: true,
        }),
        dropName: fields.text({
          label: "Drop name",
        }),
      },
    }),
  },
});
