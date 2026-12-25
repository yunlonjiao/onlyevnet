/*
 * Plain-data model for the shared booth/product directory.
 *
 * The page-only mode must be able to search, filter and find the page of an
 * item without keeping a second copy of the DOM around. These records are the
 * only source of truth for that work; card markup is rendered on demand from
 * the original project state by the caller.
 */
import {boothStreetName} from '../shared/booth-street.js';

/**
 * @typedef {Object} DirectoryRecord
 * @property {'booths'|'products'} view
 * @property {number} index position in this view's model array
 * @property {string} boothId
 * @property {string} [productId]
 * @property {number} boothIndex project-state index of the booth
 * @property {number} [productIndex] project-state index of the product
 * @property {string} search normalized search text
 * @property {string} street normalized street group
 */

/**
 * @typedef {Object} DirectoryModel
 * @property {DirectoryRecord[]} booths
 * @property {DirectoryRecord[]} products
 */

/**
 * Build the directory model from project data, without touching the DOM.
 * @param {any} state
 * @param {(value: unknown) => string} normalizeSearch
 * @returns {DirectoryModel}
 */
export function buildDirectoryModel(state, normalizeSearch){
  /** @type {DirectoryModel} */
  const model={booths:[],products:[]};
  for(const [boothIndex,booth] of (state?.booths||[]).entries()){
    const products=Array.isArray(booth?.products)?booth.products:[];
    model.booths.push({
      view:'booths',
      index:model.booths.length,
      boothId:String(booth?.id??''),
      boothIndex,
      street:boothStreetName(booth),
      search:normalizeSearch([booth?.no,booth?.name,booth?.type,booth?.intro,...products.flatMap(product=>[product?.name,product?.tag])].filter(Boolean).join(' '))
    });
    for(const [productIndex,product] of products.entries()){
      model.products.push({
        view:'products',
        index:model.products.length,
        boothId:String(booth?.id??''),
        productId:String(product?.id??''),
        boothIndex,
        productIndex,
        street:boothStreetName(booth),
        search:normalizeSearch([product?.name,product?.tag].filter(Boolean).join(' '))
      });
    }
  }
  return model;
}

/**
 * Locate an entry by its stable visitor-facing id.
 * @param {DirectoryModel} model
 * @param {'booths'|'products'} view
 * @param {unknown} id
 * @returns {number}
 */
export function findDirectoryRecord(model,view,id){
  const records=model?.[view==='products'?'products':'booths']||[];
  const key=view==='products'?'productId':'boothId';
  return records.findIndex(record=>String(record[key])===String(id));
}
