import { createClient } from "next-sanity";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { apiVersion, dataset, projectId } from "./env";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});

const builder = createImageUrlBuilder({ projectId, dataset });

export function imageUrl(source: SanityImageSource, w = 1200, h = 675) {
  return builder.image(source).width(w).height(h).fit("crop").auto("format").url();
}
