/** 表单与查询：布局、校验、查询条、文件上传、字典与手机号控件。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as Form } from "../components/form/Form.vue";
export { default as FormDialog } from "../components/form/FormDialog.vue";
export { default as FormDrawer } from "../components/form/FormDrawer.vue";
export { default as FormItem } from "../components/form/FormItem.vue";
export { default as SearchForm } from "../components/form/SearchForm.vue";
export { default as AmountInput } from "../components/form/AmountInput.vue";
export { default as DateInput } from "../components/form/DateInput.vue";
export { default as DateRangeInput } from "../components/form/DateRangeInput.vue";
export { default as DateTimeRangeInput } from "../components/form/DateTimeRangeInput.vue";
export { default as MonthPicker } from "../components/form/MonthPicker.vue";
export { default as YearPicker } from "../components/form/YearPicker.vue";
export { default as AutoComplete } from "../components/form/AutoComplete.vue";
export { default as CountdownButton } from "../components/form/CountdownButton.vue";
export { default as VirtualSelect } from "../components/form/VirtualSelect.vue";
export { default as TimeInput } from "../components/form/TimeInput.vue";
export { default as DateTimeInput } from "../components/form/DateTimeInput.vue";
export { default as TreeSelect } from "../components/form/TreeSelect.vue";
export { default as Transfer } from "../components/form/Transfer.vue";
export { default as TreeTransfer } from "../components/form/TreeTransfer.vue";
export { default as PinInput } from "../components/form/PinInput.vue";
export { default as Cascader } from "../components/form/Cascader.vue";
export { default as ColorInput } from "../components/form/ColorInput.vue";
export { default as PasswordInput } from "../components/form/PasswordInput.vue";
export { default as NumberRangeInput } from "../components/form/NumberRangeInput.vue";
export { default as RemoteSelect } from "../components/form/RemoteSelect.vue";
export { default as FileUpload } from "../components/form/FileUpload.vue";
export { default as Cropper } from "../components/form/Cropper.vue";
export { default as SchemaForm } from "../components/form/SchemaForm.vue";
export { default as PhoneInput } from "../components/form/PhoneInput.vue";
export { default as DictSelect } from "../components/form/DictSelect.vue";

export { useSearchState } from "../composables/useSearchState";
export type {
  SearchStateQuery,
  SearchStateQueryRaw,
  SearchStateQueryValue,
  UseSearchStateOptions,
  UseSearchStateReturn,
} from "../composables/useSearchState";
export {
  digitsOnly,
  formatChinaPhone,
  isChinaMobile,
  normalizePhone,
  PHONE_LENGTH,
} from "../components/form/phone";
export {
  clearDicts,
  getDict,
  hasDict,
  listDicts,
  registerDict,
  registerDicts,
  resolveDict,
} from "../components/form/dict";
export type {
  ControlSize,
  ControlColor,
  InputVariant,
  NumberRange,
  DateRange,
  DateGranularity,
  AutoCompleteItem,
  DateRangePreset,
  TransferItem,
  TransferKey,
  SegmentedItem,
  CascaderValue,
  CascaderOption,
  ColorFormat,
  PasswordStrength,
  NotificationTone,
  NotificationAction,
  NotificationOptions,
  NotificationRecord,
  FileRejectReason,
  FileCropOptions,
  FileUploadCrop,
  CropLayout,
  CropLayoutInput,
  FormFieldWidget,
  FormFieldOption,
  DictOption,
  DictSource,
  FormFieldVisibility,
  FormFieldDisabled,
  FormFieldValidator,
  FormFieldSchema,
  FormContainerKind,
  FormContainerTab,
  FieldError,
} from "../ui";
export {
  canvasToBlob,
  centerCropOffset,
  createCropLayout,
  cropImageFile,
  cropImageOutput,
  drawCropCanvas,
  loadCropImage,
  resolveCropOptions,
} from "../components/form/crop";
export type { CropImageOutput, ResolvedCropOptions } from "../components/form/crop";
export type {
  FormDialogProps,
  FormDrawerProps,
  FormErrorEvent,
  FormErrorItem,
  FormSubmitEvent,
  FormSubmitHandler,
  FormValidateHandler,
  SearchFormProps,
} from "../props";
