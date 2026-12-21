import { agents } from './agents.ts';
import { aws } from './aws.ts';
import { databases } from './databases.ts';
import { nextjs } from './nextjs.ts';
import { node } from './node.ts';
import { products } from './products.ts';
import { react } from './react.ts';
import type { TopicContent } from './types.ts';

/** All topics of the app, in the order of the home page. */
export const topics: TopicContent[] = [react, node, databases, agents, nextjs, products, aws];
