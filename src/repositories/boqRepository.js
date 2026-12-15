import { createApiClient } from '@/lib/apiClient';
import { fetchAllPages } from '@/lib/fetchAllPages';
import {
  createBOQ, createBOQItem, createBOQItemHistoryEntry, createTrackerCycle,
  createBOQItemPayload, updateBOQItemPayload, createInvoicingPlanPayload, createBoqAttachmentsFormData,
} from '@/models/boq';

const api = createApiClient('/api/Boqs');

function isNotFound(err) {
  return err.status === 404;
}

export const boqRepository = {
  async getBOQByProjectCode(projectCode) {
    try {
      let first = null;
      const items = await fetchAllPages(async (skip, take) => {
        const page = await api.get('/GetBoqByProjectCode', { projectCode, skip, take });
        first ??= page;
        return { rows: page?.boqItems ?? [], total: page?.total ?? 0 };
      });
      return first ? createBOQ({ ...first, boqItems: items }) : { projectCode, id: null, boqItems: [] };
    } catch (err) {
      if (isNotFound(err)) return { projectCode, id: null, boqItems: [] };
      throw err;
    }
  },

  async getBOQById(boqId) {
    try {
      const data = await api.get(`/GetBoqById?ID=${encodeURIComponent(boqId)}`);
      return data ? createBOQ(data) : null;
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  },

  async createBOQItem(form, boq) {
    const response = await api.post('/InsertBoqItem', createBOQItemPayload(form, boq));
    return createBOQItem(response);
  },

  /**
   * @param {number} id
   * @param {object} data
   * @returns {Promise<{ isUpdated: boolean }>}
   */
  async updateBOQItem(id, data) {
    return await api.post('/UpdateBoqItem', updateBOQItemPayload(id, data));
  },

  /**
   * @param {number|string} boqItemId
   * @param {{ baselineInvoicingDate: string, billingFrequencyId: number|string }} values
   * @param {object[]} cycles
   */
  async setInvoicingPlan(boqItemId, values, cycles) {
    return await api.post('/SetBoqItemInvoicingPlan', createInvoicingPlanPayload(boqItemId, values, cycles));
  },

  /**
   * @param {string} id
   * @param {string} boqId
   * @returns {Promise<void>}
   */
  async deleteBOQItem(id, boqId) {
    const body = {
      ItemId: id,
      BoqId: boqId ?? null,
    };
    await api.post('/DeleteBoqItem', body);
  },
  /**
   * @param {number[]} ids
   * @param {string} boqId
   * @returns {Promise<void>}
   */
  async bulkDeleteBOQItems(ids, boqId) {
    const body = {
      ItemsId: ids,
      BoqId: boqId ?? null,
    };
    await api.post('/BulkDeleteBoqItems', body);
  },

  /**
   * @param {number} boqItemId
   * @returns {Promise<object[]>}
   */
  async getBOQItemHistory(boqItemId) {
    try {
      const data = await fetchAllPages(async (skip, take) => {
        const page = await api.get('/GetBoqItemHistory', { ItemId: boqItemId, skip, take });
        return { rows: page?.history ?? [], total: page?.total ?? 0 };
      });
      return data.map(createBOQItemHistoryEntry);
    } catch (err) {
      if (isNotFound(err)) return [];
      throw err;
    }
  },

  /** @returns {Promise<string[]>} */
  async addBoqAttachments(boqId, files) {
    const data = await api.post('/AddBoqAttachments', createBoqAttachmentsFormData(boqId, files));
    return data?.attachmentIds ?? [];
  },

  async deleteBoqAttachment(boqId, attachmentId) {
    const data = await api.post('/DeleteBoqAttachment', { boqId, attachmentId });
    return data?.succeeded === true || data?.success === true;
  },

  async downloadBoqAttachment(boqId, contentId, fallbackFileName) {
    return await api.download('/DownloadBoqAttachment', { boqId, contentId }, fallbackFileName);
  },

  /**
   * @param {object} params
   * @param {string} params.anchorDate
   * @param {number|string} params.billingFrequencyId
   * @param {string} params.contractStartDate
   * @param {string} params.contractFinishDate
   * @param {string} [params.boqItemId]
   * @returns {Promise<object[]>}
   */
  async previewInvoicingPlan({ anchorDate, billingFrequencyId, contractStartDate, contractFinishDate, boqItemId }) {
    const query = {
      AnchorDate:          anchorDate,
      BillingFrequencyId:  billingFrequencyId,
      ContractStartDate:   contractStartDate,
      ContractFinishDate:  contractFinishDate,
    };
    if (boqItemId) query.BoqItemId = boqItemId;
    const data = await api.get('/GetTrackerCyclesPreview', query);
    return (data ?? []).map(createTrackerCycle);
  },

  /**
   * @param {string} boqItemId
   * @returns {Promise<object[]>}
   */
  async getTrackerCycles(boqItemId) {
    const data = await api.get('/GetTrackerCycles', { BoqItemId: boqItemId });
    return (data ?? []).map(createTrackerCycle);
  },
};
