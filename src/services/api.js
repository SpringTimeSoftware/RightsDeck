import { apiRupa } from "./axiosConfig";
import { ENDPOINTS } from "./config";

export const userLogin = async (loginData) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.LOGIN, null, { params: loginData });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const userRegister = async (registerData) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.REGISTER, null, {
      params: registerData,
    });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const fetchHomePageSearchData = async (searchParams) => {
  try {
    // Default parameters
    const defaultParams = {
      websearchtype: "ALL",
      TitleCategoryID: "",
      iBranchID: 9,
      iCompanyID: 1,
      OtherCountry: "INDIA",
      PageNumber: 1,
      PageSize: 20,
      Sortby: "sortingAcenDesc",
      MinPrice: 0,
      MaxPrice: 10000,
      ExcludeOutofStock: false,
      SiteName: "",
      SchoolCode: "",
    };

    // Merge with provided params
    const finalParams = { ...defaultParams, ...searchParams };

    // Use POST request with all required parameters
    const res = await apiRupa.post(ENDPOINTS.HOMEPAGE_SEARCH, null, {
      params: finalParams,
    });
    // console.log("Search API Response:", res.data);
    return res.data;
  } catch (err) {
    console.error("Error fetching home page search data:", err);
    console.error("Error Config:", err.config);
    console.error("Error URL:", err.config?.url);
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const fetchpublisher = async (publisherName) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.PUBLISHERNAME, null, {
      params: publisherName,
    });
    return res.data;
  } catch (err) {
    console.error("Error Fetching  Publisher data;", err);
    throw new Error(err.response?.data?.message || err.massage);
  }
};

export const insertRightsAvailability = async (rightsData) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.INSERTRIGHTS,rightsData);
    return res.data;
  } catch (err) {
    console.error("Error inserting rights availability:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const fetchRightsAvailability = async (id) => {
  const params = {
    Id: id,
  }
  try {
    const res = await apiRupa.get(ENDPOINTS.FETCHRIGHTS, { params });
    return res.data;
  } catch (err) {
    console.error("Error inserting rights availability:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const fetchLanguage = async () => {
  try {
    const res = await apiRupa.get(ENDPOINTS.FETCHLANGUAGE);
    return res.data;
  } catch (err) {
    console.error("Error fetching languages:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const fetchTerritory = async () => {
  try {
    const res = await apiRupa.get(ENDPOINTS.FETCHTERRITORY);
    return res.data;
  } catch (err) {
    console.error("Error fetching languages:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
};

export const fetchUserDetails = async (params) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.User_Details, null, { params });
    return res.data;
  } catch (err) {
    console.error("Error fetching user details:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
};
export const fetchCategories1 = async (params) => {
  try {
    const defaultParams = {
      striCompanyID: "1",
      iBranchID: 9,
    };
    const finalParams = { ...defaultParams, ...params };
    const res = await apiRupa.post(ENDPOINTS.CATEGORYSIDEBAR, null, { params: finalParams });
    return res.data;
  } catch (err) {
    console.error("Error fetching categories:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
};


//   try {
//     const defaultParams = {
//       websearchtype: "ALL",
//       TitleCategoryID: "",
//       iBranchID: 9,
//       iCompanyID: 1,
//       OtherCountry: "INDIA",
//       PageNumber: params?.PageNumber || 1,
//       PageSize: params?.PageSize || 20,
//       Sortby: "sortingAcenDesc",
//       MinPrice: 0,
//       MaxPrice: 10000,
//       ExcludeOutofStock: false,
//     };
//     const finalParams = { ...defaultParams, ...params };
//     const res = await apiRupa.post("api/WebGetAllDisplay", null, {
//       params: finalParams,
//     });
//     return res.data;
//   } catch (err) {
//     console.error("Error fetching all display books:", err);
//     throw new Error(err.response?.data?.message || err.message);
//   }
// };

export const sendMail = async(body) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.SENDMAIL, body);
    return res.data;
  } catch (err) {
    console.error("Error sending mail:", err);
    throw new Error(err.response?.data?.message || err.message);
  }
}

export const CreateGivenRights = async(body)=>{
  try {
    const res = await apiRupa.post(ENDPOINTS.CREATEGIVENRIGHTS, body);
    return res.data;
  } catch (error) {
    console.error("Error creating given rights:", error);
    throw new Error(error.response?.data?.message || error.message);
  }
}

export const FetchGivenRights = async(params) => {
  try {
    const res = await apiRupa.get(ENDPOINTS.FETCHGIVENRIGHTS, { params });
    return res.data;
  } catch (error) {
    console.error("Error fetching given rights:", error);
    throw new Error(error.response?.data?.message || error.message);
  }
};

export const UpdateGivenRightsStatus =async(params) => {
  try {
    const res = await apiRupa.post(ENDPOINTS.UPDATEGIVENRIGHTS, null, { params });
    return res.data;
  } catch (error) {
    console.error("Error updating given rights status:", error);
    throw new Error(error.response?.data?.message || error.message);
  }
};

export const uploadBookPdf = async ({ file, metadata = {} }) => {
  if (!file) {
    throw new Error("PDF file is required for upload.");
  }

  const formData = new FormData();
  formData.append("file", file);

  Object.entries(metadata).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });

  try {
    const res = await apiRupa.post(ENDPOINTS.UPLOAD_BOOK_PDF, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    console.error("Error uploading PDF:", error);
    throw new Error(error.response?.data?.message || error.message);
  }
};
