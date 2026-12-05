import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import type { ReactNode } from 'react';
import satori from 'satori';
import sharp from 'sharp';
import { authorList } from '../../utils/copyright';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { title: post.data.title, tags: post.data.tags, coAuthors: post.data.coAuthors },
  }));
}

export async function GET({ props }: APIContext) {
  const { title, tags, coAuthors } = props as { title: string; tags: string[]; coAuthors: string[] };

  const fontData = await fetch(
    'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@700&display=swap'
  ).then((res) => res.text())
    .then((css) => {
      const url = css.match(/src: url\(([^)]+)\)/)?.[1];
      return url ? fetch(url).then((res) => res.arrayBuffer()) : null;
    });

  if (!fontData) {
    return new Response('Font loading failed', { status: 500 });
  }

  const svg = await satori(
    ({
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '1200px',
          height: '630px',
          // Satori 0.63 defaults to content-box; keep the padding inside 1200x630.
          boxSizing: 'border-box',
          // Hex equivalents of the site's OKLCH tokens; Satori has no oklch().
          background: '#f8fbfa', // --bg
          padding: '60px',
          fontFamily: 'Hanken Grotesk',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    // Tags as quiet dot-separated metadata, as on the site
                    style: {
                      fontSize: '20px',
                      fontWeight: 700,
                      color: '#5c6664', // --text-secondary
                    },
                    children: tags.slice(0, 3).join('  \u00B7  '),
                  },
                },
                {
                  type: 'h1',
                  props: {
                    style: {
                      fontSize: title.length > 50 ? '48px' : '56px',
                      fontWeight: 800,
                      color: '#141c1b', // --text-primary
                      lineHeight: 1.2,
                      margin: 0,
                      maxWidth: '900px',
                    },
                    children: title,
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: '20px',
                            fontWeight: 700,
                            color: '#141c1b', // --text-primary
                          },
                          children: authorList(coAuthors),
                        },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#0f766d', // --accent
                    },
                    children: 'premonition.dev',
                  },
                },
              ],
            },
          },
        ],
      },
    } as unknown as ReactNode),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Hanken Grotesk',
          data: fontData,
          weight: 700,
          style: 'normal' as const,
        },
      ],
    }
  );

  const png = await sharp(Buffer.from(svg)).png().toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
