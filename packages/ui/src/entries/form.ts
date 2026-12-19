/** 表单与查询：布局、校验、查询条、文件上传、字典与手机号控件。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as Form } from "../components/form/Form.vue";
export { default as FormDialog } from "../components/form/FormDialog.vue";
export { default as FormItem } from "../components/form/FormItem.vue";
export { default as SearchForm } from "../components/form/SearchForm.vue";
export { default as AmountInput } from "../components/form/AmountInput.vue";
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
export type { FormDialogProps, SearchFormProps } from "../props";
