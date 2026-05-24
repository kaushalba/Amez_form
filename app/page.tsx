"use client";

import {useState} from "react";
import {supabase} from "@/lib/supabase";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";

export default function Home(){
  const [email, setemail] = useState(" ");
  const [image, setImage] = useState<File | null > (null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ()=>{
    if(!email|| !image){
      alert("Please fill all fields");
      return;
    }

    try{
      setLoading(true);

      //creating a new file name
      const cleanFileName = image.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const fileName = `${Date.now()}-${cleanFileName}`;
      //uploading the image
      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(fileName, image);

      if (uploadError) {
          console.log(uploadError);
          alert(uploadError.message);
          return;
}
      
      //get a url for the image
      const{data} = supabase.storage
        .from("images")
        .getPublicUrl(fileName);
      const imageURL = data.publicUrl;

      //save to database
      const{error:DBerror} = await supabase
        .from("submissions")
        .insert([
          {
            email,
            image_url:imageURL
          },
        ]);

        if(DBerror){
          console.log(DBerror);
          alert("Database Insert failed");
          return;
        }

        alert("Submit Successfully!!!");

        setImage(null);
        setemail("");

      
    }catch(error){
      console.log(error);
      alert("Something went wrong");
    }finally{
      setLoading(false);
    }

  };
  return(
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-10">
  
  {/* Background Glow Effects */}
  <div className="absolute inset-0">
    <div className="absolute top-0 left-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl animate-pulse"></div>
    <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl animate-pulse"></div>
  </div>

  {/* Glass Card */}
  <Card className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-[0_0_60px_rgba(0,255,255,0.15)] transition-all duration-500 hover:scale-[1.01]">
    
    {/* Top Gradient Line */}
    <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"></div>

    <CardContent className="space-y-6 p-8">

      {/* Heading */}
      <div className="space-y-2 text-center">
        <h1 className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
          Upload Form
        </h1>

        <p className="text-sm text-slate-400">
          Premium secure image upload interface
        </p>
      </div>

      {/* Email Input */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-slate-300">
          Enter your Email
        </Label>

        <Input
          type="email"
          placeholder="Enter the Email"
          value={email}
          onChange={(e) => setemail(e.target.value)}
          className="
            h-12
            rounded-xl
            border
            border-white/10
            bg-white/5
            text-white
            placeholder:text-slate-500
            backdrop-blur-xl
            transition-all
            duration-300
            focus:border-cyan-400
            focus:ring-2
            focus:ring-cyan-400/30
            hover:border-cyan-500/50
          "
        />
      </div>

      {/* File Upload */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-slate-300">
          Add Image
        </Label>

        <div
          className="
            group
            relative
            rounded-2xl
            border
            border-dashed
            border-white/10
            bg-white/5
            p-3
            transition-all
            duration-300
            hover:border-cyan-400/50
            hover:bg-white/10
          "
        >
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                setImage(e.target.files[0]);
              }
            }}
            className="
              cursor-pointer
              border-0
              bg-transparent
              text-slate-300
              file:mr-4
              file:rounded-lg
              file:border-0
              file:bg-gradient-to-r
              file:from-cyan-500
              file:to-blue-500
              file:px-4
              file:py-1
              file:text-sm
              file:font-semibold
              file:text-white
              file:transition-all
              file:duration-300
              hover:file:scale-105
            "
          />

          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"></div>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="button"
        className="
          h-12
          w-full
          rounded-xl
          bg-gradient-to-r
          from-cyan-500
          via-blue-500
          to-purple-500
          text-base
          font-semibold
          text-white
          shadow-lg
          shadow-cyan-500/20
          transition-all
          duration-300
          hover:scale-[1.02]
          hover:shadow-cyan-500/40
          active:scale-[0.98]
        "
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            Uploading...
          </div>
        ) : (
          "Submit"
        )}
      </Button>

    </CardContent>
  </Card>
</main>
  );




}
