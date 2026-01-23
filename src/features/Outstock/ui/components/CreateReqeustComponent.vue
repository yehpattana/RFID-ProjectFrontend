<template>
  <div class="space-y-3">
    <Form
      ref="formRef"
      v-slot="$form"
      :initialValues
      :resolver
      @submit="onFormSubmit"
      class="grid lg:grid-cols-1 gap-4 w-full card shadow-2xl rounded-2xl"
    >
      <div
        class="flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 mb-4 rounded-t-lg text-white font-bold text-lg"
      >
        CREATE REQUEST OUTSTOCK SCREEN
        <Button
          v-if="OUTSTOCK_STORE.OUT_EDITID"
          severity="danger"
          label="Delete"
          @click="onDelete(OUTSTOCK_STORE.OUT_EDITID)"
        />
      </div>

      <div class="grid grid-cols-2 gap-3 p-3">
        <div
          v-if="AlertMessage != ''"
          class="col-span-2 p-3 bg-sky-600 rounded-md"
        >
          <span class="text-yellow-300 font-bold">Warning </span>
          <span class="text-white font-semibold">: {{ AlertMessage }}</span>
        </div>
        <!-- Request No -->
        <div class="space-y-1">
          <label class="font-semibold">
            Request No <span class="text-red-500">*</span>
          </label>

          <div class="flex gap-2">
            <InputText
              class="flex-1 mt-1"
              name="requestNo"
              placeholder="Auto-generated"
              size="small"
              disabled
            />
            <Button
              @click="autorunRequestNo"
              size="small"
              label="Auto run"
              :disabled="OUTSTOCK_STORE.OUT_EDITID != null"
            />
          </div>

          <Message
            v-if="$form.requestNo?.invalid"
            severity="error"
            size="small"
          >
            {{ $form.requestNo.error?.message }}
          </Message>
        </div>

        <!-- Request Date -->
        <div class="space-y-2">
          <label class="font-semibold">
            Request Date <span class="text-red-500">*</span>
          </label>
          <div>
            <DatePicker
              class="mt-1"
              name="requestDate"
              size="small"
              placeholder="Select request date"
              dateFormat="dd/mm/yy"
              :readonly="closable"
              :disabled="closable"
              fluid
            />

            <Message
              v-if="$form.requestDate?.invalid"
              severity="error"
              size="small"
            >
              {{ $form.requestDate.error?.message }}
            </Message>
          </div>
        </div>

        <!-- Request Type -->
        <div class="space-y-2 col-span-2">
          <label class="font-semibold">
            Out Type <span class="text-red-500">*</span>
          </label>

          <div>
            <Select
              :options="optionInOutType"
              class="mt-1"
              size="small"
              name="outType"
              placeholder="Select Out Type"
              :readonly="closable"
              :disabled="closable"
              fluid
            />

            <Message
              v-if="$form.outType?.invalid"
              severity="error"
              size="small"
            >
              {{ $form.outType.error?.message }}
            </Message>
          </div>
        </div>

        <!-- Delivery No -->
        <div class="space-y-2">
          <label class="font-semibold">
            Request By <span class="text-red-500">*</span>
          </label>
          <div>
            <InputText
              class="mt-1"
              size="small"
              name="requestBy"
              placeholder="Enter Request By"
              :readonly="closable"
              :disabled="closable"
              fluid
            />
          </div>
        </div>

        <!-- Warehouse -->
        <div class="space-y-2">
          <label class="font-semibold">
            Outsource PO No
          </label>
          <div>
            <Select
              class="mt-1"
              size="small"
              name="outsourcePONo"
              :loading="loading"
              :options="optionPO"
              placeholder="Select PO No"
              :readonly="closable"
              :disabled="closable"
              fluid
            />
          </div>
        </div>



        <!-- Location -->
        <!-- <div class="space-y-2">
          <label class="font-semibold">
            Location <span class="text-red-500">*</span>
          </label>
          <div>
            <InputText
              class="mt-1"
              size="small"
              name="location"
              placeholder="Enter Location"
              :readonly="closable"
              :disabled="closable"
              fluid
            />
          </div>
        </div> -->






        <!-- Submit -->
        <div class="col-span-2 mt-4">
          <Button
            :severity="isEditMode ? 'warn' : 'success'"
            :label="isEditMode ? 'Submit to edit' : 'Submit to save'"
            type="submit"
            fluid
            :readonly="closable"
            :disabled="closable"
          />
        </div>
      </div>
    </Form>
    <ConfirmDialog></ConfirmDialog>
    <CreateRequestTable :showBtn="true" />
  </div>
</template>

<script setup lang="ts">
import { AuthStore } from "@/features/Login/ui/store/AuthStore";
import { receiveStockStore } from "@/features/ReceiveStockAndRegister/store/receiveStockStore";
import { useFPSWarehouseCompos } from "@/features/ReceiveStockAndRegister/ui/composables/useFPSWarehouseCompos";
import { useMaster } from "@/stores/MasterStore";
import { useConfirm, useToast } from "primevue";
import { nextTick, onMounted, onUnmounted, ref, toRaw, watch } from "vue";
import { useRouter } from "vue-router";

import DatePicker from "primevue/datepicker";

import ConfirmDialog from "primevue/confirmdialog";

import Select from "primevue/select";
import CreateRequestTable from "./table/CreateRequestTable.vue";
import RFIDModal from "@/features/ReceiveStockAndRegister/ui/components/modal/RFIDModal.vue";
import AddProductForm from "../view/AddProductForm.vue";
import {
  AutorunOutNo,
  createRequestOutstock,
  deleteRequestOutStock,
  fetchRequestOutstockByOutNo,
  GetShowRequestOut,
  PODescApi,
  updateRequestOutStock,
  warehouseInOutType,
} from "../../outstock.api";
import { outstockStore } from "../../outstock.store";
const {
  GetWarehouseOptions,
  GetAutorunReceiveInNo,
  CreateWarehouseReceive,
  UpdateWarehouseReceive,
  GetReceiveIn,
  DeleteWarehouseReceive,
} = useFPSWarehouseCompos();

const router = useRouter();
const toast = useToast();
const confirm = useConfirm();

// STORE
const RECEIVE_STORE = receiveStockStore();
const MASTER_STORE = useMaster();
const AUTH_STORE = AuthStore();
const OUTSTOCK_STORE = outstockStore();
const formRef = ref<any>();
const AlertMessage = ref<string>("");
const isEditMode = ref<boolean>(false);
const initialValues = ref({
  outType: "Outstock",
});
const optionPO = ref<string[]>([]);
const optionInOutType = ref<string[]>([]);
const loading = ref<boolean>(false);
const closable = ref(false);
const onDelete = (outNo: string) => {
  confirm.require({
    message: "Are you sure you want to delete?",
    header: "Confirmation",
    icon: "pi pi-trash",
    rejectProps: {
      label: "Cancel",
      severity: "secondary",
      outlined: true,
    },
    acceptProps: {
      label: "Save",
    },
    accept: async () => {
      if (outNo) {
        const res = await deleteRequestOutStock(outNo);
        if (res.isSuccess) {
          toast.add({
            severity: "success",
            summary: "Confirmed",
            detail: "Delete data success",
            life: 3000,
          });
          resetForm();
          router.push("/queueoutstock");
        } else {
          toast.add({
            severity: "error",
            summary: "Failed",
            detail: res.message,
            life: 3000,
          });
        }
      } else {
        alert("Not found Receive Id");
      }
    },
    reject: () => {},
  });
};

const resolver = ({ values }: any) => {
  const errors: any = {};

  if (!values.requestNo) {
    errors.requestNo = [{ message: "Request No is required." }];
  }

  if (!values.requestDate) {
    errors.requestDate = [{ message: "Request Date is required." }];
  }

  if (!values.outType) {
    errors.outType = [{ message: "Out Type is required." }];
  }

  if (!values.requestBy) {
    errors.requestBy = [{ message: "Request By is required." }];
  }



  return { values, errors };
};

const onFormSubmit = async ({ valid, values }: any) => {
  if (!valid) return;
  let requestDate = values.requestDate;

  if (values.requestDate instanceof Date) {
    const d = values.requestDate;
    requestDate =
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0");
  }
  const request = {
    header: {
      requestNo: values.requestNo,
      requestDate,
      outType: values.outType,
      requestBy: values.requestBy,
      poNo: values.outsourcePONo ?? " ",
      // location: values.location ?? " ",
      //ADD
    },
    items: toRaw(OUTSTOCK_STORE.itemListRequest),
  };
  confirm.require({
    message: "Are you sure you want to proceed?",
    header: "Confirmation",
    icon: "pi pi-exclamation-triangle",
    rejectProps: {
      label: "Cancel",
      severity: "secondary",
      outlined: true,
    },
    acceptProps: {
      label: "Save",
    },
    accept: async () => {
      if (!isEditMode.value) {
        const res = await createRequestOutstock(request);
        console.log(res);
        console.log("REQUEST PAYLOAD", request);
        if (res.isSuccess) {
          toast.add({
            severity: "success",
            summary: "Confirmed",
            detail: "Create request outstock success",
            life: 3000,
          });
        } else {
          toast.add({
            severity: "error",
            summary: "Failed",
            detail: res.message,
            life: 3000,
          });
        }
      } else {
        const res = await updateRequestOutStock(
          request.header.requestNo,
          request
        );
        if (res.isSuccess) {
          toast.add({
            severity: "success",
            summary: "Confirmed",
            detail: "Create request outstock success",
            life: 3000,
          });
        } else {
          toast.add({
            severity: "error",
            summary: "Failed",
            detail: res.message,
            life: 3000,
          });
        }
      }

      resetForm();
      OUTSTOCK_STORE.itemListRequest = [];
    },
    reject: () => {
      // Do nothing on reject
    },
  });

  // แล้วค่อย call API
};

const resetForm = async () => {
  // reset form ทั้งหมด
  if (formRef.value) {
    formRef.value.reset();
  }

  // set ค่า default หลัง reset
  // formRef.value.setValues({
  //   receiveType: "Purchase",
  // });

  // reset RFID list
  RECEIVE_STORE.listDataRFIDPO = [];
  isEditMode.value = false;
  OUTSTOCK_STORE.itemListRequest = [];
  OUTSTOCK_STORE.OUT_EDITID = null;

  await nextTick();
};
const autorunRequestNo = async () => {
  const res = await AutorunOutNo(MASTER_STORE.COMPANY);
  formRef.value.setValues({
    requestNo: res.data,
  });
};

onMounted(async () => {
  console.log(OUTSTOCK_STORE.OUT_EDITID);
  if (OUTSTOCK_STORE.OUT_EDITID != "" && OUTSTOCK_STORE.OUT_EDITID != null) {
    const res = await fetchRequestOutstockByOutNo(OUTSTOCK_STORE.OUT_EDITID);
    console.log(res);
    if (res.data.length > 0) {
      isEditMode.value = true;
      formRef.value.setValues({
        requestNo: res.data[0].outNo,
        requestDate: new Date(res.data[0].requestDate),
        outType: res.data[0].outType,
        requestBy: res.data[0].requestBy,
        outsourcePONo: res.data[0].poNo,
      });
    }
  }
});

onMounted(async () => {
  loading.value = true;
  const resPO = await PODescApi().fetchPODescOption();
  const inoutType = await warehouseInOutType().fetchInOutType();
  optionPO.value = resPO.data.map((item: any) => item.poNo);
  optionInOutType.value = inoutType.data.map((item: any) => item.inoutType);
  loading.value = false;
});

onUnmounted(() => {
  // RESET EDIT ID WHEN UNMOUNTED
  OUTSTOCK_STORE.OUT_EDITID = null;
  isEditMode.value = false;
  AlertMessage.value = "";
  resetForm();
});
watch(
  () => OUTSTOCK_STORE.itemListRequest,
  (newVal) => {
    console.log(newVal);
  }
);

watch(
  () => OUTSTOCK_STORE.itemListRequest,
  async (newVal) => {
    console.log(newVal);
    if (newVal.filter((item) => item.outStatus === true).length > 0) {
      closable.value = true;
      AlertMessage.value =
        "Request นี้มีการเบิกออกไปบางส่วนแล้วไม่สามารถแก้ไขได้";
    } else {
      closable.value = false;
    }
  }
);
</script>

<style scoped></style>
