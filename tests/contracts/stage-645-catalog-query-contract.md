# Stage 645 contract checks

- [ ] Query text length >160 reports query_too_long.
- [ ] Page limit below 1 or above 50 reports limit_out_of_range.
- [ ] Offset outside 0–10,000 reports offset_out_of_range.
- [ ] Unsupported sort reports unsupported_sort and normalizes to relevance.
- [ ] Valid inputs produce valid=true and normalized bounds.
- [ ] Function privileges remain revoked from public, anon and authenticated.
- [ ] No query logging, catalog retrieval, operational data, or live deployment is introduced.
