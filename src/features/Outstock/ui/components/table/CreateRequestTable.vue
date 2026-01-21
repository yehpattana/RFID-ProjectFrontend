<template>
  <div class="">
    <DataTable
      :value="OUTSTOCK_STORE.itemListRequest"
      v-model:filters="filters"
      filterDisplay="row"
      paginator
      :rows="10"
      :rowsPerPageOptions="[10, 20, 50]"
      showGridlines
      tableStyle="min-width: 40rem"
      removableSort
    >
      <template #empty> No items </template>

      <template v-if="props.showBtn == true" #header>
        <div class="flex flex-row justify-between items-center">
          <span class="font-semibold text-lg">Out Stock Items</span>
          <Button
            @click="
              () => {
                visible = !visible;
              }
            "
            security="primary"
            :disabled="closable"
            label="Add Product"
          />
        </div>
      </template>

      <!-- Product Code Column -->
      <Column
        field="productCode"
        header="Product Code"
        sortable
        :showFilterMenu="false"
      >
        <template #filter="{ filterModel, filterCallback }">
          <InputText
            v-model="filterModel.value"
            type="text"
            @input="filterCallback()"
            placeholder="Search"
            class="w-full"
          />
        </template>
        <template #body="{ data }">
          {{ data.productCode }}
        </template>
      </Column>

      <!-- Color Column -->
      <Column field="color" header="Color" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <InputText
            v-model="filterModel.value"
            type="text"
            @input="filterCallback()"
            placeholder="Search"
            class="w-full"
          />
        </template>
        <template #body="{ data }">
          {{ data.color }}
        </template>
      </Column>

      <!-- Size Column -->
      <Column field="size" header="Size" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <InputText
            v-model="filterModel.value"
            type="text"
            @input="filterCallback()"
            placeholder="Search"
            class="w-full"
          />
        </template>
        <template #body="{ data }">
          {{ data.size }}
        </template>
      </Column>

      <!-- Qty Column -->
      <Column field="qty" header="Qty" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <InputNumber
            v-model="filterModel.value"
            @input="filterCallback()"
            placeholder="Search"
            class="w-full"
          />
        </template>
        <template #body="{ data }">
          <span class="font-semibold text-right block">
            {{ data.qty }}
          </span>
        </template>
      </Column>

      <!-- UOM Column -->
      <Column field="uom" header="UOM" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <InputText
            v-model="filterModel.value"
            type="text"
            @input="filterCallback()"
            placeholder="Search"
            class="w-full"
          />
        </template>
        <template #body="{ data }">
          {{ data.uom }}
        </template>
      </Column>

      <!-- Action Column -->
      <Column header="Action" style="width: 6rem" bodyClass="text-center">
        <template #body="{ index }">
          <Button
            icon="pi pi-trash"
            severity="danger"
            text
            rounded
            :disabled="closable"
            @click="removeItem(index)"
          />
        </template>
      </Column>

      <template #footer>
        Total {{ OUTSTOCK_STORE.itemListRequest.length }} items
      </template>
    </DataTable>

    <RFIDModal v-model:visible="visible" title="Add Product Item">
      <AddProductForm @update:itemListRequest="AddProductItem" />
    </RFIDModal>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { FilterMatchMode } from "@primevue/core/api";
import type { RequestOutItem } from "@/features/Outstock/outstock.model";
import RFIDModal from "@/features/ReceiveStockAndRegister/ui/components/modal/RFIDModal.vue";
import AddProductForm from "../../view/AddProductForm.vue";
import { outstockStore } from "@/features/Outstock/outstock.store";
import { getDetailRequest } from "@/features/Outstock/outstock.api";

const visible = ref(false);
const OUTSTOCK_STORE = outstockStore();
const props = defineProps<{ showBtn: boolean }>();
const closable = ref(false);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  productCode: { value: null, matchMode: FilterMatchMode.CONTAINS },
  color: { value: null, matchMode: FilterMatchMode.CONTAINS },
  size: { value: null, matchMode: FilterMatchMode.CONTAINS },
  qty: { value: null, matchMode: FilterMatchMode.EQUALS },
  uom: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const AddProductItem = (newItem: RequestOutItem) => {
  console.error(newItem);
  if (
    OUTSTOCK_STORE.itemListRequest.some(
      (item) =>
        item.productCode == newItem.productCode &&
        item.color == newItem.color &&
        item.size == newItem.size
    )
  ) {
    const index = OUTSTOCK_STORE.itemListRequest.findIndex(
      (item) =>
        item.productCode == newItem.productCode &&
        item.color == newItem.color &&
        item.size == newItem.size
    );
    if (index !== -1) {
      OUTSTOCK_STORE.itemListRequest[index].qty += newItem.qty;
      console.log(OUTSTOCK_STORE.itemListRequest);
      return;
    }
  }
  OUTSTOCK_STORE.itemListRequest.push(newItem);
  console.log(OUTSTOCK_STORE.itemListRequest);
};

const removeItem = (index: number) => {
  OUTSTOCK_STORE.itemListRequest.splice(index, 1);
};

watch(
  () => OUTSTOCK_STORE.OUT_EDITID,
  async (newVal) => {
    console.log(newVal);
    if (newVal == "" || newVal == null) {
      return;
    }

    const res = await getDetailRequest(newVal);
    console.log(res);
    OUTSTOCK_STORE.itemListRequest = res.data.map((item: any) => ({
      productCode: item.itemCode,
      color: item.colorCode,
      size: item.size,
      qty: item.outQty,
      uom: item.uom,
      outStatus: item.outStatus,
    }));

    if (
      OUTSTOCK_STORE.itemListRequest.filter((item) => item.outStatus === true)
        .length > 0
    ) {
      closable.value = true;
    } else {
      closable.value = false;
    }
  },
  { immediate: true }
);
</script>

<style scoped></style>
