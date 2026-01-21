<template>
  <div>
    <DataTable
      :value="products"
      v-model:filters="filters"
      filterDisplay="row"
      paginator
      :rows="10"
      :rowsPerPageOptions="[10, 20, 50]"
      showGridlines
      scrollable
      scrollHeight="500px"
      dataKey="requestNo"
      :globalFilterFields="requestOutStockColumns.map((c) => c.field)"
    >
      <template #empty>No data</template>

      <!-- Request No Column -->
      <Column
        field="outNo"
        header="Request No"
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
            size="small"
          />
        </template>
        <template #body="{ data }">
          <span
            class="text-sky-600 cursor-pointer hover:underline"
            @click="
              edit(
                data.outNo,
                data.itemCode,
                data.colorCode,
                data.size,
                data.outQty
              )
            "
          >
            {{ data.outNo }}
          </span>
        </template>
      </Column>

      <!-- Request Date Column -->
      <Column
        field="requestDate"
        header="Request Date"
        sortable
        dataType="date"
        :showFilterMenu="false"
      >
        <template #filter="{ filterModel, filterCallback }">
          <DatePicker
            v-model="filterModel.value"
            @update:modelValue="filterCallback()"
            dateFormat="dd/mm/yy"
            placeholder="Select Date"
            class="w-full"
            size="small"
          />
        </template>
        <template #body="{ data }">
          {{ formatDate(data.requestDate) }}
        </template>
      </Column>

      <!-- Out Type Column -->
      <Column
        field="outType"
        header="Out Type"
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
            size="small"
          />
        </template>
        <template #body="{ data }">
          {{ data.outType }}
        </template>
      </Column>

      <!-- Request By Column -->
      <Column
        field="requestBy"
        header="Request By"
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
            size="small"
          />
        </template>
        <template #body="{ data }">
          {{ data.requestBy }}
        </template>
      </Column>

      <!-- Product Code Column -->
      <Column
        field="itemCode"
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
            size="small"
          />
        </template>
        <template #body="{ data }">
          {{ data.itemCode }}
        </template>
      </Column>

      <!-- Color Column -->
      <Column field="colorCode" header="Color" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <MultiSelect
            v-model="filterModel.value"
            :options="[...new Set(products.map((p) => p.colorCode))]"
            @change="filterCallback()"
            size="small"
            placeholder="Color"
            class="w-full"
            :maxSelectedLabels="1"
          />
        </template>
        <template #body="{ data }">
          {{ data.colorCode }}
        </template>
      </Column>

      <!-- Size Column -->
      <Column field="size" header="Size" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <MultiSelect
            v-model="filterModel.value"
            :options="[...new Set(products.map((p) => p.size))]"
            @change="filterCallback()"
            size="small"
            placeholder="Size"
            class="w-full"
            :maxSelectedLabels="1"
          />
        </template>
        <template #body="{ data }">
          {{ data.size }}
        </template>
      </Column>

      <!-- Qty Column -->
      <Column field="outQty" header="Qty" sortable :showFilterMenu="false">
        <template #filter="{ filterModel, filterCallback }">
          <InputNumber
            v-model="filterModel.value"
            @input="filterCallback()"
            placeholder="Search"
            class="w-full"
            size="small"
          />
        </template>
        <template #body="{ data }">
          {{ data.outQty }}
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
            size="small"
          />
        </template>
        <template #body="{ data }">
          {{ data.uom }}
        </template>
      </Column>

      <!-- Action Column -->
      <Column header="Action" :exportable="false" style="width: 120px">
        <template #body="{ data }">
          <div class="flex gap-2 justify-center">
            <Button
              label="Scan Out"
              size="small"
              severity="info"
              @click="
                edit(
                  data.outNo,
                  data.itemCode,
                  data.colorCode,
                  data.size,
                  data.outQty
                )
              "
            />

            <Button
              @click="
                async () => {
                  edit(data.outNo, data.itemCode, data.colorCode, data.size);
                  console.log(data);
                  OUTSTOCK_STORE.requestOutStock = {
                    outNo: data.outNo,
                    itemCode: data.itemCode,
                    color: data.colorCode,
                    size: data.size,
                  };
                  await router.push('/queueoutstock/create');
                }
              "
              label="Edit Request"
              size="small"
              severity="secondary"
              :disabled="data.outType === 'Sell from Shopify'"
            />
          </div>
        </template>
      </Column>

      <template #footer> Total {{ products?.length ?? 0 }} items </template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { receiveStockStore } from "@/features/ReceiveStockAndRegister/store/receiveStockStore";
import type { ProductTransactionResult } from "@/features/ReceiveStockAndRegister/types/productOnlineType";
import { formatDate } from "@/utils/format";
import { onMounted, ref } from "vue";
import { FilterMatchMode, FilterOperator } from "@primevue/core/api";
import { useFPSWarehouseCompos } from "@/features/ReceiveStockAndRegister/ui/composables/useFPSWarehouseCompos";
import { useFPSProductTransCompose } from "@/features/ReceiveStockAndRegister/ui/composables/useFPSProductTransCompose";
import { useRouter } from "vue-router";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import { fetchRequestOutstock } from "@/features/Outstock/outstock.api";
import type { OutRequest } from "@/features/Outstock/outstock.model";
import { outstockStore } from "@/features/Outstock/outstock.store";

const products = ref<OutRequest[]>([]);

const requestOutStockColumns = ref([
  { field: "outNo", header: "Request No", filter: true },
  {
    field: "requestDate",
    header: "Request Date",
    dataType: "date",
    filter: true,
  },
  { field: "outType", header: "Out Type", filter: true },
  { field: "requestBy", header: "Request By", filter: true },
  { field: "itemCode", header: "Product Code", filter: true },
  { field: "colorCode", header: "Color", filter: true },
  { field: "size", header: "Size", filter: true },
  { field: "outQty", header: "Qty", filter: true },
  { field: "uom", header: "UOM", filter: true },
]);

const OUTSTOCK_STORE = outstockStore();
const { getTrans } = useFPSProductTransCompose();
const { GetReceiveIn } = useFPSWarehouseCompos();
const router = useRouter();
const data = ref<OutRequest[]>([]);
const selectDate = ref<[Date | null, Date | null] | null>(null);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  outNo: { value: null, matchMode: FilterMatchMode.CONTAINS },
  requestDate: { value: null, matchMode: FilterMatchMode.DATE_IS },
  outType: { value: null, matchMode: FilterMatchMode.CONTAINS },
  requestBy: { value: null, matchMode: FilterMatchMode.CONTAINS },
  itemCode: { value: null, matchMode: FilterMatchMode.CONTAINS },
  colorCode: { value: null, matchMode: FilterMatchMode.IN },
  size: { value: null, matchMode: FilterMatchMode.IN },
  outQty: { value: null, matchMode: FilterMatchMode.EQUALS },
  uom: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

function filterDateBetween(value: [Date | null, Date | null] | null) {
  console.log(value);
  if (
    selectDate.value == null ||
    selectDate.value[0] == null ||
    selectDate.value[1] == null
  )
    return;
  if (!selectDate.value || !selectDate.value[0] || !selectDate.value[1]) {
    products.value = data.value;
    return;
  }

  const [start, end] = selectDate.value;

  const from = new Date(start);
  const to = new Date(end);
  from.setHours(0, 0, 0, 0);
  to.setHours(23, 59, 59, 999);

  products.value = data.value.filter((item) => {
    if (!item.requestDate) return false;
    const itemDate = new Date(item.requestDate);
    return itemDate >= from && itemDate <= to;
  });
}

const clearDatePicker = () => {
  selectDate.value = null;
  products.value = data.value;
};

const edit = (
  outNo: string,
  itemCode: string,
  color: string,
  size: string,
  qty?: number
) => {
  OUTSTOCK_STORE.OUT_EDITID = outNo;
  OUTSTOCK_STORE.OUT_EDITID = outNo;
  OUTSTOCK_STORE.requestOutStock = {
    outNo: outNo,
    itemCode: itemCode,
    color: color,
    size: size,
    qty: qty || 0,
  };
  router.push("/queueoutstock/scanoutstock");
};

onMounted(async () => {
  const res = await fetchRequestOutstock();
  products.value = res.data;
  console.log(products.value);
});
</script>

<style scoped></style>
