---
name: visualize-hash-map
description: Use when the user asks to visualize, diagram, animate or explain how a hash map, hash table, dictionary or lookup by key works in code you wrote or changed, for example "show me how the cache you added looks things up", "animate how keys end up in buckets", or "what happens when two keys collide". Produces a self-contained HTML page in the CS learning site's style that draws the buckets and the entries chained inside them and plays set, a collision and get with the user's real keys and lines. Typical for hand-written hash tables, caches and memoization keyed by id, symbol tables, deduplication with a set, counting and grouping, and any code that depends on a hash function.
---

# Visualize: Hash map (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a hash map. The site's lesson ("Data Structures / Hash map") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Hash map`, scenario `kind` = `"diagram"` (the map is a `client` node, buckets are `class` nodes in a column, entries are `object` nodes chained to their bucket by `uses` edges).

## 1. Confirm it is really a hash map

Look for all of these:

- A **hash function** (or a call to one) that turns a key into a number.
- That number **reduced to an index**, usually with `%` the number of buckets or a bit mask.
- **Storage addressed by that index**: an array of buckets, slots or lists.
- A rule for **two keys with the same index** (chaining, or probing the next slot).

It is probably something else when:

- the code only calls the language's built-in `Map`, `dict` or object and never shows its internals: draw the idea once (keys, buckets) and say in the lead sentence that the real internals are the runtime's,
- items are found by scanning or by sorted order: that is a list or a search tree,
- the key is used directly as an array index with no hashing: that is a direct-address table, simpler than this.

If the code resolves collisions by **open addressing** (probing the next free slot) and not chaining, draw buckets as one column and show the probe as the focus moving down it. Do not invent chains the code does not have.

## 2. Pick the sample

Use the user's real keys, at most **3 entries** and **4 buckets**, so the picture fits. Work the real hash by running the user's function (or by calculation), never by guessing. Choose keys so that **two of them collide** if the code can collide, and say if the real map has more buckets than you drew. If the real bucket count is large, still draw 4 and the same arithmetic with `% 4`, and say so.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Hash function | The function or expression that turns a key into a number |
| Bucket index | The `% length` or mask that maps the hash onto a bucket |
| Buckets | The array of lists, slots or chains that holds entries |
| Entry | The key and value pair, and whether the key is kept so lookups can compare it |
| Collision rule | Chaining (a list per bucket) or probing (the next free slot) |
| Resize | The code that adds buckets and re-places every entry when the map gets full, if there is any |

## 4. Scenario outline

8 to 12 steps, one `diagram` scenario with `hidden` entries that appear as they are set.

1. The empty map and its buckets. Name the real class and the bucket count.
2. A `set`: the key is hashed. Send a `message` along the map-to-bucket edge with the real arithmetic (`hash("cat") % 4 = 2`).
3. The entry lands in that bucket, the other buckets untouched.
4. A second `set` that goes to an empty bucket (one step, can reuse the message).
5. A third `set` that **collides**: same bucket, bucket already occupied (`accent` for the existing entry). Name it a collision.
6. The collision rule in action: the new entry is chained or probed next to the old one.
7. A `get` of the colliding key: the same hash, the same bucket, then the search inside the bucket (earlier entries `focus`, no match, move on).
8. The match and the returned value as a reversed `message`.
9. The payoff: a `get` of a key alone in its bucket, other buckets `dim`, showing a lookup touches one short bucket however many keys there are.
10. If the code resizes, one step: more buckets, and every entry placed again with the new `%`.

## 5. What to say about the code

Name the real hash function and what it hashes (the whole key, or a field). Say where the key is compared with `===` or `equals` after the bucket is found, and why that comparison is needed. Mention the load factor or resize threshold if the code has one, and what happens with the real data it is given.

## 6. Trade-offs to cover

- Gains: `set` and `get` are O(1) on average, independent of how many keys the map holds.
- Costs: the worst case is O(n) when many keys share a bucket; keys come back in no useful order; spare buckets cost memory; a resize costs O(n) at once; mutable keys whose hash changes after insertion are lost.

## 7. Finish

Validate the page and tell the user where it is, as the guide describes.
