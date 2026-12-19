import { Navigate } from "react-router-dom";
import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Grid,
  TextField
} from "@mui/material";
import { useFormik, type FormikHelpers } from "formik";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import { loginTC } from "@/features/auth/model/authReducer";

type FormValues = {
  email: string,
  password: string,
  rememberMe: boolean,
}

type LoginError = Partial<FormValues>;

const Login = () => {
  const isLoggedIn = useAppSelector<boolean>(state => state.auth.isLoggedIn);
  const dispatch = useAppDispatch();

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    validate: (values) => {
      const errors: LoginError = {};
      if (!values.email) {
        errors.email = "Email is required";
      } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)) {
        errors.email = "Invalid email address";
      }
      if (!values.password) {
        errors.password = "Password is required";
      } else if (values.password.length <= 2) {
        errors.password = "Password length must be more than 2 characters";
      }
      return errors;
    },
    onSubmit: async (values: FormValues, formikHelpers: FormikHelpers<FormValues>) => {
      const action = await dispatch(loginTC(values));
      if (loginTC.rejected.match(action)) {
        if (action.payload?.fieldsErrors?.length) {
          const error = action.payload.fieldsErrors[0];
          formikHelpers.setFieldError(error.field, error.error);
        }
      } else {
        formik.resetForm();
      }
    },
  });

  if (isLoggedIn) {
    return <Navigate to="/" />
  }

  return (
    <Grid container style={{ justifyContent: "center" }}>
      <Grid style={{ width: "100%", maxWidth: "300px" }}>
        <form onSubmit={formik.handleSubmit}>
          <FormControl>
            <FormLabel>
              <p>Use the test account credentials to log in:</p>
              <p>Email: test@example.com</p>
              <p>Password: test</p>
            </FormLabel>
            <FormGroup>
              <TextField
                label={"Email"}
                {...formik.getFieldProps("email")}
                margin={"normal"}
              />
              {
                formik.touched.email && formik.errors.email &&
                <div style={{ color: "red" }}>{formik.errors.email}</div>
              }
              <TextField
                type={"password"}
                label={"Password"}
                {...formik.getFieldProps("password")}
                margin={"normal"}
              />
              {
                formik.touched.password && formik.errors.password &&
                <div style={{ color: "red" }}>{formik.errors.password}</div>
              }
              <FormControlLabel
                label={"Remember me"}
                control={
                  <Checkbox
                    {...formik.getFieldProps("rememberMe")}
                    checked={formik.values.rememberMe}
                  />
                }
              />
              <Button type={"submit"} variant={"contained"} color={"primary"}>
                Login
              </Button>
            </FormGroup>
          </FormControl>
        </form>
      </Grid>
    </Grid>
  );
};

export default Login;
