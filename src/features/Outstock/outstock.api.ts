import { apiService } from "@/lib/service";
import type {
  CreateWarehouseOutDTO,
  OutRequest,
  OutstockRequest,
  ScanOutStockRequest,
  ShowRequestOutResponseDTO,
} from "./outstock.model";

const API_PATH = "/rfidApi/FPSProductOnline/";

export const fetchRequestOutstock = async () => {
  try {
    const res = await apiService.get(
      "/rfidApi/FPSWarehouse/GetListRequestOutstock"
    );
    return res.data;
  } catch (err: any) {
    throw err;
  }
};

export const fetchRequestOutstockByOutNo = async (outNo: string) => {
  try {
    const res = await apiService.get(
      "/rfidApi/FPSWarehouse/GetRequestOutstockDetail/" + outNo
    );

    return res.data;
  } catch (err: any) {
    throw err;
  }
};

export const getDetailRequest = async (outNo: string) => {
  try {
    const res = await apiService.get(
      "/rfidApi/FPSWarehouse/GetDetailRequest/" + outNo
    );
    return res.data;
  } catch (err: any) {
    throw err;
  }
};

export const fetchOption = async () => {
  try {
    const res = await apiService.get(API_PATH + "Gets");
    return res.data;
  } catch (error) {
    return error;
  }
};

export const checkDetail = async (
  itemCode: string,
  colorCode: string,
  size: string
) => {
  try {
    const res = await apiService.get(
      API_PATH +
        `CheckDetail?ItemCode=${itemCode}&ColorCode=${colorCode}&Size=${size}`
    );
    return res.data;
  } catch (error) {
    return error;
  }
};

export const getUOM = async (
  itemCode: string,
  colorCode: string,
  size: string
) => {
  try {
    const res = await apiService.get(
      API_PATH +
        `GetUOM?ItemCode=${itemCode}&ColorCode=${colorCode}&Size=${size}`
    );
    return res.data;
  } catch (error) {
    return error;
  }
};

export const createRequestOutstock = async (req: OutstockRequest) => {
  try {
    const res = await apiService.post(
      "/rfidApi/FPSWarehouse/CreateRequestOutstock",
      req
    );
    return res.data;
  } catch (err: any) {
    return err;
  }
};

export const updateRequestOutStock = async (
  outNo: string,
  req: OutstockRequest
) => {
  try {
    const res = await apiService.put(
      `/rfidApi/FPSWarehouse/UpdateRequestOutstock/${outNo}`,
      req
    );
    return res.data;
  } catch (err: any) {
    return err;
  }
};

export const deleteRequestOutStock = async (outNo: string) => {
  try {
    var res = await apiService.delete(
      `/rfidApi/FPSWarehouse/DeleteRequestOutstock/${outNo}`
    );
    return res.data;
  } catch (err: any) {
    return err;
  }
};
export const PODescApi = () => {
  const api = "/rfidApi/PODesc/OutOptions";

  const fetchPODescOption = async () => {
    try {
      const res = await apiService.get(api);
      return res.data;
    } catch (error) {
      return error;
    }
  };

  return { fetchPODescOption };
};

export const CheckEPCOutStock = async (
  EPC: string,
  request: ScanOutStockRequest
) => {
  try {
    const res = await apiService.post(
      "/rfidApi/RFID/" + `CheckEPCOutStock/${EPC}`,
      request
    );
    return res.data;
  } catch (error) {
    return error;
  }
};

export const warehouseInOutType = () => {
  const api = "/rfidApi/FPSWarehouseInOutType/";

  const fetchInOutType = async () => {
    try {
      const res = await apiService.get(api + "OutOptions");
      return res.data;
    } catch (error) {
      return error;
    }
  };

  return { fetchInOutType };
};

export const AutorunOutNo = async (company: string) => {
  try {
    const res = await apiService.get(
      "/rfidApi/FPSWarehouse/AutoRunOutNo/" + company
    );
    return res.data;
  } catch (error) {
    return error;
  }
};

export const InoutTypeApi = async () => {
  try {
    const res = await apiService.get(
      "/rfidApi/FPSWarehouseInOutType/OutOptions"
    );
    return res.data;
  } catch (err: any) {
    throw err;
  }
};

export const GetOutDetail = async () => {
  try {
    const res = await apiService.get("/rfidApi/FPSProductOnline/GetOutDetail");
    return res.data;
  } catch (err: any) {
    throw err;
  }
};

export const CreateWarehouseOutstock = async (req: CreateWarehouseOutDTO) => {
  try {
    const res = await apiService.post(
      "/rfidApi/FPSWarehouse/CreateWarehouseOutstock",
      req
    );

    return res.data;
  } catch (err: any) {
    throw err;
  }
};

export const GetShowRequestOut = async (req: ShowRequestOutResponseDTO) => {
  try {
    const res = await apiService.post(
      "/rfidApi/FPSWarehouse/GetShowRequestOUT",
      req
    );
    return res.data;
  } catch (err: any) {
    throw err;
  }
};
