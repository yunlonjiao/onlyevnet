CREATE INDEX IF NOT EXISTS idx_signup_entries_request_id ON signup_entries(form_id, json_extract(data_json,'$.requestId')) WHERE json_extract(data_json,'$.requestId') IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_collect_entries_request_id ON collect_entries(project_id, json_extract(data_json,'$.requestId')) WHERE json_extract(data_json,'$.requestId') IS NOT NULL;
