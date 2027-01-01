package users

import (
	"encoding/json"
	"reflect"
	"testing"
)

func TestImageSmoothKeyNavFieldsInNonAdminEditable(t *testing.T) {
	typ := reflect.TypeOf(NonAdminEditable{})
	cases := []struct {
		fieldName string
		jsonKey   string
	}{
		{"ImageAdKeyNav", "imageAdKeyNav"},
		{"ImageArrowKeySmooth", "imageArrowKeySmooth"},
	}
	for _, tc := range cases {
		f, ok := typ.FieldByName(tc.fieldName)
		if !ok {
			t.Fatalf("NonAdminEditable missing field %s", tc.fieldName)
		}
		if f.Type.Kind() != reflect.Pointer || f.Type.Elem().Kind() != reflect.Bool {
			t.Fatalf("field %s must be *bool, got %s", tc.fieldName, f.Type.String())
		}
		if f.Tag.Get("json") != tc.jsonKey+",omitempty" {
			t.Fatalf("field %s json tag = %q, want %q", tc.fieldName, f.Tag.Get("json"), tc.jsonKey+",omitempty")
		}
	}
}

func TestImageSmoothKeyNavPointerSemantics(t *testing.T) {
	// nil pointers serialize omitted (omitempty), unmarshal missing stays nil
	u := User{NonAdminEditable: NonAdminEditable{}}
	data, err := json.Marshal(u)
	if err != nil {
		t.Fatalf("marshal failed: %v", err)
	}
	var m map[string]interface{}
	if err := json.Unmarshal(data, &m); err != nil {
		t.Fatalf("unmarshal map failed: %v", err)
	}
	if _, exists := m["imageAdKeyNav"]; exists {
		t.Fatalf("expected imageAdKeyNav omitted when nil, got %v", m["imageAdKeyNav"])
	}
	if _, exists := m["imageArrowKeySmooth"]; exists {
		t.Fatalf("expected imageArrowKeySmooth omitted when nil, got %v", m["imageArrowKeySmooth"])
	}

	// false/true round-trip to non-nil pointers
	in := `{"imageAdKeyNav":false,"imageArrowKeySmooth":true}`
	var u2 User
	if err := json.Unmarshal([]byte(in), &u2); err != nil {
		t.Fatalf("unmarshal bools failed: %v", err)
	}
	if u2.ImageAdKeyNav == nil || *u2.ImageAdKeyNav != false {
		t.Fatalf("expected ImageAdKeyNav pointer(false), got %+v", u2.ImageAdKeyNav)
	}
	if u2.ImageArrowKeySmooth == nil || *u2.ImageArrowKeySmooth != true {
		t.Fatalf("expected ImageArrowKeySmooth pointer(true), got %+v", u2.ImageArrowKeySmooth)
	}
	out, err := json.Marshal(u2)
	if err != nil {
		t.Fatalf("marshal u2 failed: %v", err)
	}
	var m2 map[string]interface{}
	if err := json.Unmarshal(out, &m2); err != nil {
		t.Fatalf("unmarshal m2 failed: %v", err)
	}
	if v, ok := m2["imageAdKeyNav"]; !ok || v != false {
		t.Fatalf("expected imageAdKeyNav=false in JSON, got %v", m2["imageAdKeyNav"])
	}
	if v, ok := m2["imageArrowKeySmooth"]; !ok || v != true {
		t.Fatalf("expected imageArrowKeySmooth=true in JSON, got %v", m2["imageArrowKeySmooth"])
	}
}
